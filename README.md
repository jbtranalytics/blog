# blog

A Markdown-driven blog that compiles to a plain static site, deployable on
GitHub Pages.

Two separate things:

- **`content/`** — a plain library of Markdown files. No toolchain, no schema
  files, no build. Any editor or script can read and write it.
- **`web/`** — the renderer. One SvelteKit project that consumes the library and
  prerenders it to `web/build`.

## Quick start

```bash
just install   # pnpm install
just dev       # http://localhost:5173/blog/
just build     # static site in web/build
just preview   # serve the build locally
```

`just` is a convenience wrapper — `cd web && pnpm dev` works just as well.

## Viewing the build

`just build` writes plain files to `web/build`, and **they must be served** —
opening `web/build/index.html` from disk will not look right (module scripts
assume HTTP). Use:

```bash
just preview   # http://localhost:4173/blog/
```

The trailing `/blog/` matches production: `kit.paths.base` is `/blog`, so bare
`http://localhost:5173/` is a 404 both locally and on GitHub Pages.

## Writing a post

Create a Markdown file inside `content/`. That's the whole workflow:

```bash
$EDITOR content/my-new-post.md
```

It appears at `/posts/my-new-post/` on the next build. Front matter is
**optional** — everything has a fallback:

| What        | Comes from                                                            |
| ----------- | --------------------------------------------------------------------- |
| Title       | `title:` → filename (`my-first-post.md` → "My first post")            |
| Date        | `date:` → `YYYY-MM-DD-` filename prefix → file modification time      |
| Description | `description:` → first paragraph                                      |
| Tags        | `tags: [meta, writing]`, or `tags: meta, writing`                     |
| Draft       | `draft: true` — visible in `just dev`, excluded from `just build`     |

A bare file with no front matter at all is a valid post. When nothing supplies
a date, the build warns and uses the file's modification time, which on CI means
the checkout time — so date the posts you care about ordering by.

The fully specified form:

```markdown
---
title: Your title
date: 2026-12-10
description: One sentence used for cards, meta tags, and the feed.
tags: [meta, writing]
---

Body text in Markdown.
```

**Where a file goes** decides what it becomes:

- `content/pages/*.md` → a static page at `/<slug>/`
- anything else — `content/*.md`, `content/posts/*.md`, nested folders → a post

Filenames may start with a date (`2026-12-10-hello-world.md`); the prefix sets
the date and is stripped from the slug → `/posts/hello-world/`. Two files
producing the same slug fails the build rather than silently overwriting.

### Images and other files

Everything in the library ships. Non-Markdown files are published under
`/assets/`, mirroring their path:

```
content/img/photo.png   →   /assets/img/photo.png
```

Relative image links resolve against the post's own file, so they work from any
depth without thinking about URLs:

```markdown
![A photo](../../img/photo.png)
```

Files and folders whose names start with `.` are ignored completely — that's the
place for scratch work you don't want published (`content/.drafts/`,
`content/.obsidian/`). Images referenced from a post must exist, or the build
fails rather than shipping a broken link.

## The content library is independent

`content/` is just a directory of files. The renderer points at it and does all
the work, so the two can live apart:

```bash
BLOG_CONTENT_DIR=~/src/blogs/content just build
```

The default is `../content` relative to `web/`. Everything under it is picked up
automatically: `.md` files become posts, `pages/` becomes static pages, and any
other subdirectory is just organization.

## How it works

1. **`web/content-plugin.ts`** — a Vite plugin. It walks the library, parses
   front matter (`gray-matter`), renders Markdown (`markdown-it`), highlights
   code (`shiki`), and publishes everything as `virtual:blog-content`.
2. **`web/src/lib/content.ts`** — turns those documents into site documents:
   URLs, reading time, excerpts, tag and year indexes.
3. **`web/src/routes/`** — SvelteKit renders the pages; `adapter-static`
   prerenders every route, plus `feed.xml`, `sitemap.xml`, and `robots.txt`
   from their `+server.ts` endpoints.

Internal links are validated during prerender: a link to a missing page fails
the build.

## Configuration

Edit `web/src/lib/site.ts` for the title, tagline, `baseUrl`, navigation, and
posts per page. `baseUrl` drives canonical URLs, the feed, and the sitemap.

## Deploying to GitHub Pages

Live at <https://jbtranalytics.github.io/blog/>.

1. Push to `main` — `.github/workflows/pages.yml` builds and deploys.
2. In the repository: **Settings → Pages → Source: GitHub Actions**.
3. Custom domain: add the domain to `web/static/CNAME`, then move the base
   path back to the root (see below).

The site is served from a project subpath, so `kit.paths.base` in
`web/svelte.config.js` and `baseUrl` in `site.ts` both carry `/blog`. Two rules
keep that working:

- Every internal `href` goes through `link()` from `$lib/content`; a bare
  `/about/` would resolve to the domain root and 404.
- Markdown links and images need no prefix — `content-plugin.ts` applies the
  base while rendering, so `[RSS](/feed.xml)` becomes `/blog/feed.xml`.

Prerendering fails the build on any link that skips the base, which is what
caught the last few absolute paths in `app.html`.

## Layout

```
content/                     the library (plain Markdown)
  posts/*.md
  pages/*.md
GLOSSARY.md                  what the words mean — read with AGENTS.md
AGENTS.md                    the rules, commands, and ownership split
Justfile                     convenience recipes (all pnpm)
web/                         the renderer
  content-plugin.ts          content → virtual:blog-content
  svelte.config.js           adapter-static, prerender, trailing slashes
  src/
    app.css                  the design system
    lib/{site,content,theme}.ts
    lib/components/          SiteHeader, SiteFooter, PostCard, …
    routes/                  home, posts/[slug], [slug], tags, archive, page/[n]
```

## Requirements

Node 22+, pnpm 12+. No Python.
