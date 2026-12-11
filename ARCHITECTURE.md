# ARCHITECTURE.md — how the library and the renderer fit together

> Index: [`AGENTS.md`](./AGENTS.md). Rules: [`RULES.md`](./RULES.md). Words:
> [`GLOSSARY.md`](./GLOSSARY.md). Refusals: [`HATE.md`](./HATE.md).

## Two halves, one direction

`content/` is a library of Markdown: no toolchain, no build step, no config, no
generated files. `web/` is the only build: SvelteKit + Vite, prerendered into
`web/build`.

The dependency points one way. The renderer reads the library; the library never
learns that a renderer exists — nothing in `content/` imports, configures, or
references `web/`, and nothing writes into `content/`.

## The pipeline

```
content/**/*.md   library file      plain Markdown, optional front matter
      │ web/content-plugin.ts       walk, parse, render, highlight, mirror assets
      ▼
content document  ContentDocument   { kind, slug, source, metadata, html, words }
      │ web/src/lib/content.ts      urls, tags, years, excerpt, reading time
      ▼
site document     Document          { slug, url, title, date, tags, minutes, … }
      │ web/src/routes/**           one route per page
      ▼
web/build/**/index.html
```

## How a file becomes a document

- **Kind** — `content/pages/<name>.md` is a page, served at `/<slug>/`; every other
  `.md` is a post, served at `/posts/<slug>/`. Only a top-level `pages/` is special.
- **Slug** — the basename, minus any `YYYY-MM-DD[-_ ]` prefix, slugified. A duplicate
  slug within a kind fails the build.
- **Title** — front matter, else the filename with separators turned into spaces.
- **Date** — front matter, else the filename prefix, else the file's modification
  time (posts only, and the build warns).
- **Tags** — strings from front matter; slugified and deduped at the site layer.
- **Draft** — `draft: true` is skipped by the build and included whenever a dev
  server or preview serves the site.
- **Assets** — every non-Markdown file is copied into `web/static/assets/` and served
  at `<base>/assets/<path>`; a relative image link resolves against its own file.
- **Words** — prose only, code excluded. Reading time is `ceil(words / 220)`.

Each step names a different thing on purpose. See `GLOSSARY.md` before renaming one.

## Ownership

| Thing | Owner | Notes |
| ----- | ----- | ----- |
| Page bodies, images, files | `content/` | Inert data. Zero logic, zero config, no build step. |
| Front matter | `content/` | Declarative metadata only: `title`, `date`, `tags`, `description`, `draft`. |
| Parsing, Markdown → HTML, highlighting | `web/content-plugin.ts` | All logic. |
| URLs, routing, layout, nav, chrome | `web/src/routes/`, `web/src/lib/site.ts` | All logic. |
| Feed, sitemap, robots | `web/src/routes/*/+server.ts` | All logic, prerendered. |
| Publishing | git + GitHub Actions | There is no CMS and no write path. |

Consequences:

- **Nothing writes into `content/`.** The only disk writes in the repository are into
  `web/static/assets/` (the gitignored asset mirror) — always inside the renderer,
  never the library.
- **There is no create/edit mechanism.** No admin UI, no API, no form actions: every
  endpoint is a prerendered `GET`. Adding or changing a post means a commit.
- **`content/` is not the whole page.** It is every page *body*; header, footer, nav
  links, site identity, tag index, and archive are renderer-side.

## Build time and runtime

There is no runtime. `web/src/routes/+layout.ts` sets `prerender = true` and
`trailingSlash = 'always'`; `adapter-static` writes HTML, and the `Justfile` copies
`build/404/index.html` to `build/404.html`. The feed, sitemap, and robots endpoints
are `+server.ts` `GET`s, prerendered to files.

Everything expensive happens once, at build: Markdown rendering, Shiki highlighting,
front matter, tag and year indexes, excerpts, reading time, sitemap, feed. The
browser receives HTML, a stylesheet, and enough JavaScript for the theme toggle.

## Serving model

The site is served from a project subpath: `https://jbtranalytics.github.io/blog/`.
`kit.paths.base` is `/blog` and `site.baseUrl` is that origin plus the path, so
canonical URLs, the feed, and the sitemap agree with where the files actually land.
With `paths.relative`, SvelteKit emits relative asset URLs, which is also why
`just dev` (`localhost:5173/blog/`) and `just preview` (`localhost:4173/blog/`) serve
the same subpath as production.

## Deploy

Push to `main` → `.github/workflows/pages.yml` builds on Node 22 with
`pnpm install --frozen-lockfile`, uploads `web/build`, and deploys with
`actions/deploy-pages`. Pages builds from Actions, not from a branch.
