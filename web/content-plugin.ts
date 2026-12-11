/**
 * Vite plugin that publishes the content library as one virtual module.
 *
 * The library is a plain directory of Markdown files, kept outside this project
 * (default `../content`, override with `BLOG_CONTENT_DIR`). It has no build
 * step of its own: any editor, script, or other tool can read and write it.
 *
 * This plugin is the *consumer*. At dev/build start it walks the directory,
 * renders every file, and exposes the result as `virtual:blog-content`:
 *
 *     export const documents = [
 *       { kind, slug, source, metadata, html, words }, ...
 *     ];
 *
 * Rendering (Markdown, syntax highlighting, front matter) happens here, at
 * build time, so neither the browser nor the content library needs any of it.
 */
import { copyFile, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';

import matter from 'gray-matter';
import MarkdownIt from 'markdown-it';
import { createHighlighter, type BundledLanguage } from 'shiki';
import type { Plugin, ResolvedConfig, ViteDevServer } from 'vite';

/** The slice of Rollup's plugin context this plugin uses. */
type PluginCtx = { error(message: string): never; warn(message: string): void };

/** A configured markdown-it instance. */
type Markdown = InstanceType<typeof MarkdownIt>;

/** Module id routes import. */
const VIRTUAL_ID = 'virtual:blog-content';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

export type DocumentKind = 'post' | 'page';

/**
 * Subdirectory served as static pages. Every other `.md` in the library is a
 * post — no `posts/` wrapper required.
 */
const PAGES_DIR = 'pages';

/**
 * URL prefix for non-Markdown files in the library (images, PDFs, …). They are
 * mirrored into `static/assets/`, so `content/img/a.png` is served at
 * `/assets/img/a.png`.
 */
const ASSET_URL = 'assets';

/** Languages bundled for syntax highlighting. */
const LANGUAGES: BundledLanguage[] = [
  'javascript',
  'typescript',
  'svelte',
  'python',
  'bash',
  'json',
  'yaml',
  'toml',
  'css',
  'html',
  'markdown',
  'sql',
  'diff'
];

const THEME = 'github-dark';

/** What the plugin puts in the virtual module. */
export type ContentMetadata = {
  title: string;
  description: string;
  date: string | null;
  tags: string[];
  draft: boolean;
};

export type RawDocument = {
  kind: DocumentKind;
  slug: string;
  source: string;
  metadata: ContentMetadata;
  html: string;
  words: number;
};

type Shiki = Awaited<ReturnType<typeof createHighlighter>>;

/** Count prose words, ignoring fenced and inline code. */
function countWords(markdown: string): number {
  const prose = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/`[^`\n]*`/g, ' ');
  return prose.split(/\s+/).filter(Boolean).length;
}

/** Lowercase, hyphenated slug from arbitrary text. */
function slugify(value: string): string {
  return (
    value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'untitled'
  );
}

/** Normalise YAML dates so the virtual module stays plain JSON. */
function normalizeDate(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value.trim() : null;
}

/** Last-modified date of a file, as `YYYY-MM-DD`. */
async function fileDate(file: string): Promise<string | null> {
  try {
    const { mtime } = await stat(file);
    return mtime.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

/** Human title from a filename: `my-first-post` -> `My first post`. */
function titleFromStem(stem: string): string {
  const words = stem.replace(/[-_]+/g, ' ').trim();
  if (!words) return 'Untitled';
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Collapse `.` and `..` so asset URLs stay clean. */
function joinPath(dir: string, src: string): string {
  const parts = [...dir.split('/').filter(Boolean), ...src.split('/')];
  const out: string[] = [];
  for (const part of parts) {
    if (part === '.' || part === '') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return out.join('/');
}

/** Keep only the front matter fields a post or page may use. */
function normalizeMetadata(data: Record<string, unknown>): ContentMetadata {
  return {
    title: typeof data.title === 'string' ? data.title : '',
    description: typeof data.description === 'string' ? data.description : '',
    date: normalizeDate(data.date),
    tags: Array.isArray(data.tags)
      ? data.tags.map(String)
      : typeof data.tags === 'string'
        ? data.tags.split(',').map((tag) => tag.trim())
        : [],
    draft: data.draft === true
  };
}

/** Markdown renderer with Shiki-backed fence highlighting. */
function createRenderer(highlighter: Shiki, basePath: string): Markdown {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true
  });

  md.renderer.rules.fence = (tokens, index) => {
    const token = tokens[index];
    // A fence with no (or an unbundled) language renders unhighlighted.
    const lang = (token.info || '').trim().split(/\s+/)[0];
    if (!lang || !highlighter.getLoadedLanguages().includes(lang)) {
      return `<pre class="shiki"><code>${md.utils.escapeHtml(token.content)}</code></pre>\n`;
    }
    return highlighter.codeToHtml(token.content, {
      lang: lang as BundledLanguage,
      theme: THEME
    });
  };

  // Links that leave the site open in a new tab; in-site paths stay in-tab.
  md.core.ruler.push('external_links', (state) => {
    for (const token of state.tokens) {
      for (const child of token.children ?? []) {
        if (child.type !== 'link_open') continue;
        const href = String(child.attrGet('href') ?? '');
        if (!/^https?:\/\//.test(href)) continue;
        child.attrSet('target', '_blank');
        child.attrSet('rel', 'noopener noreferrer');
      }
    }
  });

  // Relative image paths resolve against the source file, then point at the
  // mirrored asset directory: `![](img/a.png)` in `notes/post.md` becomes
  // `<base>/assets/notes/img/a.png`. Site-absolute links get the same base, so
  // content never has to know how the site is deployed.
  md.core.ruler.push('internal_urls', (state) => {
    const dir = typeof state.env?.dir === 'string' ? state.env.dir : '';
    for (const token of state.tokens) {
      for (const child of token.children ?? []) {
        if (child.type === 'image') {
          const src = String(child.attrGet('src') ?? '');
          if (
            !src ||
            src.startsWith('/') ||
            src.startsWith('#') ||
            /^[a-z][a-z0-9+.-]*:/i.test(src)
          ) {
            continue;
          }
          child.attrSet('src', `${basePath}/${ASSET_URL}/${joinPath(dir, src)}`);
        } else if (child.type === 'link_open') {
          const href = String(child.attrGet('href') ?? '');
          if (href.startsWith('/') && !href.startsWith('//')) {
            child.attrSet('href', `${basePath}${href}`);
          }
        }
      }
    }
  });

  return md;
}

/** Every file under `dir`, split into Markdown documents and static assets. */
async function walk(
  dir: string
): Promise<{ markdown: string[]; assets: string[] }> {
  const markdown: string[] = [];
  const assets: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await walk(path);
      markdown.push(...nested.markdown);
      assets.push(...nested.assets);
    } else if (entry.name.endsWith('.md')) {
      markdown.push(path);
    } else {
      assets.push(path);
    }
  }
  return { markdown, assets };
}

/**
 * Mirror the library's non-Markdown files into `outDir`, so the site can serve
 * them. The mirror is rebuilt from scratch each time, so deleted files vanish.
 */
async function syncAssets(
  contentDir: string,
  outDir: string
): Promise<string[]> {
  const { assets } = await walk(contentDir);
  await rm(outDir, { recursive: true, force: true });
  for (const file of assets) {
    const target = join(outDir, relative(contentDir, file));
    await mkdir(dirname(target), { recursive: true });
    await copyFile(file, target);
  }
  return assets;
}

/**
 * Render the whole library into plain serialisable documents.
 */
async function loadDocuments(
  contentDir: string,
  includeDrafts: boolean,
  highlighter: Shiki,
  ctx: PluginCtx,
  basePath: string
): Promise<RawDocument[]> {
  const md = createRenderer(highlighter, basePath);
  const documents: RawDocument[] = [];
  const seen = new Map<string, string>();
  const { markdown } = await walk(contentDir);

  for (const file of markdown) {
    const source = relative(contentDir, file).split('\\').join('/');
    const segments = source.split('/');
    // Anything under `pages/` is a page; every other .md is a post.
    const kind: DocumentKind = segments[0] === PAGES_DIR ? 'page' : 'post';

    const basename = (segments[segments.length - 1] ?? '').replace(/\.md$/, '');
    const dated = /^(\d{4}-\d{2}-\d{2})[-_ ]?(.+)$/.exec(basename);
    const stem = dated ? dated[2] : basename;
    const slug = slugify(stem);

    const previous = seen.get(`${kind}:${slug}`);
    if (previous) {
      ctx.error(
        `${source}: duplicate ${kind} slug "${slug}" (already used by ${previous})`
      );
    }
    seen.set(`${kind}:${slug}`, source);

    const { data, content: body } = matter(await readFile(file, 'utf8'));
    const metadata = normalizeMetadata(data);

    // Date: front matter, then a dated filename, then the file's mtime.
    let date = metadata.date ?? dated?.[1] ?? null;
    if (!date && kind === 'post') {
      date = await fileDate(file);
      ctx.warn(
        `${source}: no date, using file modification time (${date ?? 'unknown'}); ` +
          'add "date:" or a YYYY-MM-DD filename for stable ordering'
      );
    }

    if (metadata.draft && !includeDrafts) continue;

    const sourceDir = source.includes('/')
      ? source.slice(0, source.lastIndexOf('/'))
      : '';

    documents.push({
      kind,
      slug,
      source,
      metadata: {
        ...metadata,
        title: metadata.title || titleFromStem(stem),
        date
      },
      html: md.render(body, { dir: sourceDir }),
      words: countWords(body)
    });
  }

  return documents;
}

/** The plugin. @param {{ dir?: string, base?: string }} [options] */
export function content({ dir, base }: { dir?: string; base?: string } = {}): Plugin {
  let contentDir = '';
  let assetDir = '';
  let basePath = '';
  let includeDrafts = false;
  const highlighter = createHighlighter({ themes: [THEME], langs: LANGUAGES });

  return {
    name: 'blog:content',

    configResolved(config: ResolvedConfig) {
      contentDir = resolve(config.root, dir ?? '../content');
      assetDir = resolve(config.root, 'static', ASSET_URL);
      // Deploy base for internal links: '/blog' on GitHub project pages, ''
      // when the site is served from a domain root.
      basePath = (base ?? '').replace(/\/$/, '');
      includeDrafts = config.command === 'serve';
    },

    async buildStart() {
      // Mirror images & files into static/ before SvelteKit copies it out.
      await syncAssets(contentDir, assetDir);
    },

    resolveId(id: string) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },

    async load(this: PluginCtx, id: string) {
      if (id !== RESOLVED_ID) return null;
      const documents = await loadDocuments(
        contentDir,
        includeDrafts,
        await highlighter,
        this,
        basePath
      );
      return `export const documents = ${JSON.stringify(documents)};\n`;
    },

    async configureServer(server: ViteDevServer) {
      await syncAssets(contentDir, assetDir);
      // The library sits outside Vite's root, so watch it explicitly.
      server.watcher.add(contentDir);
      const refresh = async (file: string) => {
        if (!file.startsWith(contentDir)) return;
        if (file.endsWith('.md')) {
          const module = server.moduleGraph.getModuleById(RESOLVED_ID);
          if (module) server.moduleGraph.invalidateModule(module);
        } else {
          // A new or changed image: rebuild the mirror before reloading.
          await syncAssets(contentDir, assetDir);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', (file) => void refresh(file));
      server.watcher.on('change', (file) => void refresh(file));
      server.watcher.on('unlink', (file) => void refresh(file));
    }
  };
}
