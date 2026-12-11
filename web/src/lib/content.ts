/**
 * Indexes the content library for the site.
 *
 * The library (`../content`) is plain Markdown with no build step of its own.
 * `web/content-plugin.js` renders it at build time and exposes the result as
 * `virtual:blog-content`; this module adds the presentation concerns — URLs,
 * reading time, excerpts, and the tag/year indexes.
 */
import { documents, type ContentDocument } from 'virtual:blog-content';

import { base } from '$app/paths';

import { site } from './site';

export { site };

export type Tag = { name: string; slug: string };

export type Document = {
  slug: string;
  url: string;
  title: string;
  description: string;
  date: string | null;
  tags: Tag[];
  draft: boolean;
  minutes: number;
  excerpt: string;
  html: string;
};

export type TagArchive = {
  name: string;
  slug: string;
  count: number;
  posts: string[];
};
export type YearArchive = { year: number; posts: string[] };

/** Lowercase, hyphenated slug from arbitrary text. */
export function slugify(value: string): string {
  return (
    value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'untitled'
  );
}

/** One-line summary: the front matter description, or the first paragraph. */
function excerptFor(document: ContentDocument): string {
  if (document.metadata.description) return document.metadata.description;
  const paragraph = /<p[^>]*>([\s\S]*?)<\/p>/.exec(document.html)?.[1] ?? '';
  const text = paragraph
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 180) return text;
  return `${text.slice(0, 180).split(' ').slice(0, -1).join(' ')}\u2026`;
}

/** Turn a rendered content document into a site document. */
function toDocument(document: ContentDocument): Document {
  return {
    slug: document.slug,
    url:
      document.kind === 'post'
        ? `/posts/${document.slug}/`
        : `/${document.slug}/`,
    title: document.metadata.title || document.slug,
    description: document.metadata.description,
    date: document.metadata.date,
    tags: document.metadata.tags
      .filter(Boolean)
      .map((name) => ({ name, slug: slugify(name) }))
      .filter(
        (tag, index, all) =>
          all.findIndex((other) => other.slug === tag.slug) === index
      ),
    draft: document.metadata.draft,
    minutes: Math.max(1, Math.ceil(document.words / 220)),
    excerpt: excerptFor(document),
    html: document.html
  };
}

/** Every published post, newest first. */
export const posts: Document[] = documents
  .filter((document) => document.kind === 'post')
  .map(toDocument)
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

/** Every static page, alphabetical. */
export const pages: Document[] = documents
  .filter((document) => document.kind === 'page')
  .map(toDocument)
  .sort((a, b) => a.title.localeCompare(b.title));

const postIndex = new Map(posts.map((post) => [post.slug, post]));

/** Posts grouped by tag, most-used first. */
export const tags: TagArchive[] = (() => {
  const buckets = new Map<string, TagArchive>();
  for (const post of posts) {
    for (const tag of post.tags) {
      const archive = buckets.get(tag.slug) ?? {
        name: tag.name,
        slug: tag.slug,
        count: 0,
        posts: []
      };
      archive.count += 1;
      archive.posts.push(post.slug);
      buckets.set(tag.slug, archive);
    }
  }
  return [...buckets.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
})();

/** Posts grouped by publication year, newest first. */
export const years: YearArchive[] = (() => {
  const buckets = new Map<number, string[]>();
  for (const post of posts) {
    if (!post.date) continue;
    const year = Number(post.date.slice(0, 4));
    buckets.set(year, [...(buckets.get(year) ?? []), post.slug]);
  }
  return [...buckets.entries()]
    .map(([year, slugs]) => ({ year, posts: slugs }))
    .sort((a, b) => b.year - a.year);
})();

/** Look up a post by slug. */
export function postBySlug(slug: string): Document | undefined {
  return postIndex.get(slug);
}

/** Resolve a list of slugs into posts, skipping any that no longer exist. */
export function postsFor(slugs: string[]): Document[] {
  return slugs
    .map((slug) => postIndex.get(slug))
    .filter((post): post is Document => post !== undefined);
}

/** Look up a tag archive by slug. */
export function tagBySlug(slug: string): TagArchive | undefined {
  return tags.find((tag) => tag.slug === slug);
}

/** Look up a static page by slug. */
export function pageBySlug(slug: string): Document | undefined {
  return pages.find((page) => page.slug === slug);
}

/** Total number of paginated index pages. */
export const totalPages = Math.max(1, Math.ceil(posts.length / site.postsPerPage));

/** Slice of posts for a 1-based page number. */
export function pageSlice(page: number): Document[] {
  const start = (page - 1) * site.postsPerPage;
  return posts.slice(start, start + site.postsPerPage);
}

/** Turn a site-relative path into an absolute URL. */
export function absolute(path: string): string {
  return `${site.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Prefix an app path with the deploy base — `/blog` on GitHub project pages,
 * empty for a custom domain at the root. Use this for every internal `href`.
 */
export function link(path: string): string {
  return `${base}${path}`;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

const MONTHS_SHORT = MONTHS.map((month) => month.slice(0, 3));

/** Format an ISO date (`YYYY-MM-DD`) as `10 December 2026` or `10 Dec 2026`. */
export function formatDate(
  iso: string | null,
  style: 'long' | 'short' = 'long'
): string {
  if (!iso) return '';
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return iso;
  const names = style === 'long' ? MONTHS : MONTHS_SHORT;
  return `${day} ${names[month - 1]} ${year}`;
}
