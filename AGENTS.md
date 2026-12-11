# AGENTS.md — index of this repository

This file is an index. One row per file or directory, saying what it contains. It
holds no rules, no conventions, and no explanations: those live in the files this
table points at. If something needs saying, say it in the file that owns the concept
and add a row here.

## Documents

| File | Contains |
| ---- | -------- |
| [`RULES.md`](./RULES.md) | what you must and must not do — toolchain, content, links and names, code, documents, verification |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | how the library and the renderer fit together — pipeline, how a file becomes a document, ownership, build-time model, serving model, deploy |
| [`GLOSSARY.md`](./GLOSSARY.md) | one word per concept, the collisions this repository has resolved, and the synonyms it does not use |
| [`HATE.md`](./HATE.md) | what this project refuses to build, and the reason for each refusal |
| `AGENTS.md` (this) | the index |

## Content library

| Path | Contains |
| ---- | -------- |
| `content/pages/*.md` | content pages, served at `/<slug>/` |
| `content/**/*.md` | posts — every `.md` not under `pages/`, served at `/posts/<slug>/` |
| `content/**` (non-`.md`) | assets, mirrored to `web/static/assets/` and served at `<base>/assets/<path>` |

## Renderer — ingest

| File | Contains |
| ---- | -------- |
| `web/content-plugin.ts` | the Vite plugin: walks the library, parses front matter, renders Markdown with Shiki highlighting, applies the deploy base to links and images, mirrors assets, publishes `virtual:blog-content` |
| `web/src/blog-content.d.ts` | the types of `virtual:blog-content`: `ContentMetadata`, `ContentDocument`, `documents` |

## Renderer — data

| File | Contains |
| ---- | -------- |
| `web/src/lib/content.ts` | site documents: `posts`, `pages`, `tags`, `years`, lookups (`postBySlug`, `postsFor`, `tagBySlug`, `pageBySlug`), pagination (`totalPages`, `pageSlice`), and the helpers `slugify`, `absolute`, `link`, `formatDate` |
| `web/src/lib/site.ts` | the `Site` type and the site's identity: title, tagline, description, `baseUrl`, author, lang, posts per page, nav, social links |
| `web/src/lib/theme.ts` | light/dark helpers: `currentTheme`, `applyTheme`, `toggleTheme`, reading and writing `localStorage` and `data-theme` |

## Renderer — pages

| Path | Contains |
| ---- | -------- |
| `web/src/routes/+layout.ts` | `prerender = true` and `trailingSlash = 'always'` for every route |
| `web/src/routes/+layout.svelte` | the page shell: skip link, `SiteHeader`, `main`, `SiteFooter` |
| `web/src/routes/+page.svelte` | the home page: page 1 of the post index |
| `web/src/routes/page/[n]/` | index pages 2..n — `+page.ts` generates the entries and slices the posts, `+page.svelte` renders them |
| `web/src/routes/posts/[slug]/` | one post — `+page.ts` loads it with its newer/older neighbours, `+page.svelte` renders it |
| `web/src/routes/[slug]/` | one content page |
| `web/src/routes/tags/+page.svelte` | the tag index with per-tag counts |
| `web/src/routes/tags/[tag]/` | one tag archive |
| `web/src/routes/archive/+page.svelte` | posts grouped by year |
| `web/src/routes/404/+page.svelte` | the not-found page body |
| `web/src/routes/+error.svelte` | the error page for thrown 4xx/5xx responses |
| `web/src/routes/feed.xml/+server.ts` | the RSS feed, a prerendered `GET` |
| `web/src/routes/sitemap.xml/+server.ts` | the sitemap, a prerendered `GET` |
| `web/src/routes/robots.txt/+server.ts` | robots.txt, a prerendered `GET` |
| `web/src/lib/components/*.svelte` | presentational components: `SiteHeader` (nav, theme toggle), `SiteFooter` (social, RSS), `PostCard`, `PostNav`, `Pagination`, `TagList`, `PageHeader`, `Seo` (title, meta, canonical) |
| `web/src/app.html` | the HTML shell: lang, `data-theme`, generator meta, favicon and feed links via `%sveltekit.assets%`, a pre-paint theme script, `%sveltekit.head%`, `%sveltekit.body%` |
| `web/src/app.css` | the design system, in sections: tokens → layout → components → prose |
| `web/src/app.d.ts` | ambient SvelteKit `App` namespace, currently empty, kept for `Locals`/`Platform` typing |

## Renderer — configuration

| File | Contains |
| ---- | -------- |
| `web/svelte.config.js` | `adapter-static` writing to `build/`, `paths.base` = `/blog`, `paths.relative`, and the prerender rules (`entries`, `handleHttpError: 'fail'`) |
| `web/vite.config.ts` | the plugins `content({ dir, base })` and `sveltekit()`, and the dev port |
| `web/package.json` | the scripts (`dev`, `build`, `preview`, `check`, `sync`) and the dependency list |
| `web/tsconfig.json` | TypeScript config extending `.svelte-kit/tsconfig.json` |
| `web/pnpm-lock.yaml` | the locked dependency graph CI installs from |
| `web/pnpm-workspace.yaml` | the pnpm workspace declaration |

## Operations

| File | Contains |
| ---- | -------- |
| `Justfile` | task recipes, each documented inline: `install`, `dev`, `build`, `preview`, `check`, `new`, `clean`, `stat`, `commit`; `build` also copies `404/index.html` to `404.html` |
| `.github/workflows/pages.yml` | the deploy: install with pnpm, build on Node 22, upload `web/build`, deploy to GitHub Pages |
| `.gitignore` | installed, generated, environment, editor, and OS paths |
| `.editorconfig` | editor defaults: charset, whitespace, final newline |
| `LICENSE` | the license terms |
