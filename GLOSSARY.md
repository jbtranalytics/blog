# Glossary — what the words mean

> **The rules live in [`RULES.md`](./RULES.md). Read them first.** They own what to do,
> what not to do, the commands, and the ownership split between `content/` and
> `web/`. [`AGENTS.md`](./AGENTS.md) is only the index of what is where. This file
> owns exactly one thing: **vocabulary**. Nothing here is a requirement; everything
> here is a definition.
>
> If a rule and this file ever disagree, the rule is right and this file is stale —
> fix it.
> Before you name a variable, a component, a heading, or a commit, find the
> concept below. **If the concept is missing, add it here in the same commit as
> the code.** One concept, one word, one identifier — that is the whole mechanism.

## Why this file exists

Three different things in this repository are called *page*. Two layers are both
called *document*. Three helpers return something that looks like a URL. Names
that overlap produce bugs that read like correct code, so every concept below gets
one word, and every word maps to one identifier.

## The pipeline — every arrow changes the word

```
content/**/*.md     a library file      plain Markdown on disk, no build step
      │  web/content-plugin.ts
      ▼
content document    ContentDocument     one file, rendered flat: html + words
      │  web/src/lib/content.ts
      ▼
site document       Document            url, tags, minutes, excerpt
      │  web/src/routes/**
      ▼
route               +page.svelte        one HTML file in web/build
```

| Layer    | Call it          | Type                            | Built by            | Fields |
| -------- | ---------------- | ------------------------------- | ------------------- | ------ |
| Disk     | library file     | *(nothing — it is just a file)* | you                 | prose + optional front matter |
| Rendered | content document | `ContentDocument`               | `content-plugin.ts` | `kind, slug, source, metadata, html, words` |
| Site     | site document    | `Document`                      | `content.ts`        | `slug, url, title, description, date, tags, draft, minutes, excerpt, html` |

A word lower in that stack never means the thing above it. "Content document" and
"site document" are not interchangeable even though both carry a post's data.

**One object, two names, and that is deliberate:** inside the plugin the type is
`RawDocument`; the shape published across the virtual-module boundary is declared
`ContentDocument` in `web/src/blog-content.d.ts`. Same object. Say *raw document*
inside `content-plugin.ts`, *content document* everywhere else.

## Collisions, resolved

| Word         | Meaning A | Meaning B | Meaning C | Say instead |
| ------------ | --------- | --------- | --------- | ----------- |
| **page**     | *content page* — `kind: 'page'`, a `.md` under top-level `content/pages/`, served at `/<slug>/` (`pages`, `pageBySlug`) | *index page* — one slice of the post index at `/page/<n>/`, 1-based, `n >= 2` because page 1 is `/` (`totalPages`, route `page/[n]`) | *route component* — any `+page.svelte` | content page / index page / route component |
| **document** | site document (`Document`) | content document (`ContentDocument`, plugin-side `RawDocument`) | the browser `document` global | qualify it; never pass a bare `document` |
| **url**      | site-relative path — `/posts/hello-world/`, what `Document.url` and `site.nav` hold | what an `href` needs — `link(path)` → `/blog/posts/hello-world/` | what anything off-site needs — `absolute(path)` → `https://…/blog/posts/hello-world/` | path / href / canonical URL |
| **base**     | base path — `kit.paths.base` = `/blog` in `svelte.config.js` | base URL — `site.baseUrl` = `https://jbtranalytics.github.io/blog` in `site.ts` | the `<base>` HTML element *(unused)* | base path / base URL |
| **meta**     | `metadata` — normalized front matter (`ContentMetadata`) | meta tag — SEO head output, `Seo.svelte` | `summary` — the string in `<meta name="description">` | metadata / meta tag / summary |
| **excerpt**  | card text — front-matter description, else first paragraph, capped at 180 chars | — | — | excerpt (never "summary", never "teaser") |
| **tag**      | a front matter string — `tags: [a, b]` | `Tag` — `{ name, slug }`, slugified and deduped by slug | `TagArchive` — `{ name, slug, count, posts }` once posts are grouped | tag / `Tag` / tag archive |
| **post**     | any `.md` whose first path segment is not `pages` | — | — | post (never "entry", "article", "blog post") |
| **asset**    | any non-Markdown file in the library (the `assets` half of `walk`) | the *mirror* — its copy in `web/static/assets/`, served at `<base>/assets/<path>` | — | asset / mirror |
| **draft**    | `draft: true` — skipped by `just build`, included whenever the dev server or preview serves the site | — | — | draft ("private" only covers `content/.drafts/`, which is gitignored) |

### Two collisions are still live in the code

Do not copy these; correct them the next time you are in the file.

- `pageSlice(page)` and `Pagination`'s `page` prop use **page** for the *index page
  number*. `totalPages` is the count of index pages, not of content pages. Rename
  to `pageNumber` and `indexPageCount` when you touch them.
- `content.ts` uses `document` as a variable name (`toDocument(document)`,
  `posts.filter((document) => …)`), shadowing the DOM global. Harmless because the
  module only runs at build time; prefer `item`, `doc`, `post`, or `page`.

## Words that do not exist here

| Do not say | Say | Why |
| ---------- | --- | --- |
| entry, article, blog post | post | one word for the unit of writing |
| category, label | tag | a tag is the only grouping |
| id | slug | slugs are the only identifiers in URLs |
| header (as data) | front matter | headers are HTTP responses |
| template, theme | route component, layout, `app.css` | Svelte components and CSS, not themes |
| README | `RULES.md` (rules) or `GLOSSARY.md` (words) | one file cannot hold five concepts; see below |
| CMS, admin, dashboard, upload, database, backend, API | *(nothing)* | there is no write path; publishing is a commit |
| config file, settings | `web/src/lib/site.ts` | site identity has exactly one home |
| static site generator config | `svelte.config.js` (`kit`) | the adapter and paths live there |
| SSR, server render | prerender | there is no server at runtime |
| page (for `/page/2/`) | index page 2 | see the collisions table |

**No `README.md`.** It is the most overloaded filename there is: GitHub renders it,
npm ships it, Docker copies it, and every project means something different by it.
Here it meant quick start + writing + previewing + deploying + layout at once. Its
concepts now live where they belong — rules in `RULES.md`, structure in
`ARCHITECTURE.md`, vocabulary here, prose in `content/`. `HATE.md` records the
decision; do not add one back.

## Naming rules

1. **The narrower concept takes the modifier.** `content page` / `index page`,
   `content document` / `site document`. Never let the broader word stand alone.
2. **Prose and code agree.** If this file says *asset*, the identifier says
   `asset`. Rename both in the same commit, or neither.
3. **A new concept earns a row before it earns a name.** Add the row in the commit
   that introduces the code.
4. **Never name anything after a DOM global**: `document`, `location`, `history`,
   `status`, `name`, `event`, `window`. Use `doc`, `path`, `state`, `title`.
5. **Prefer the boring word.** `posts`, `pages`, `tags`, `words`. Clever names
   collide, and then they need this file.

## Where to look

| Question | File |
| -------- | ---- |
| What are the rules? | [`RULES.md`](./RULES.md) |
| How do the library and the renderer fit together? | [`ARCHITECTURE.md`](./ARCHITECTURE.md) |
| Which file contains what? | [`AGENTS.md`](./AGENTS.md) |
| What have we refused to build, and why? | [`HATE.md`](./HATE.md) |
| How does a file become a content document? | `web/content-plugin.ts` |
| How does a document get a URL, tags, time, excerpt? | `web/src/lib/content.ts` |
| What is the site's identity, nav, and `baseUrl`? | `web/src/lib/site.ts` |
| What renders, and which routes exist? | `web/src/routes/**` |
| What does the design system call things? | `web/src/app.css` (`.prose`, `.post-card`, `.tag`) |
| What ships? | `web/build` — generated, never edit |

## Keeping this honest

- If `RULES.md` and this file disagree about behaviour, `RULES.md` is right.
- If the code uses a word this file forbids, one of them is wrong: fix the code or
  amend the row. Never leave both standing.
- When a concept dies, delete its row. A glossary of dead words teaches nothing.

---

**Still reading? Good — now read [`RULES.md`](./RULES.md) before changing
anything.** This file tells you what to call things; that one tells you what to do
with them.



