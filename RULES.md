# RULES.md — what you must and must not do

> Index: [`AGENTS.md`](./AGENTS.md). Structure: [`ARCHITECTURE.md`](./ARCHITECTURE.md).
> Words: [`GLOSSARY.md`](./GLOSSARY.md). Refusals: [`HATE.md`](./HATE.md) — the reason
> behind these rules. Where a rule and a refusal disagree, the rule wins.

## Toolchain

- **One toolchain, and it lives in `web/`.** TypeScript, Svelte, JavaScript only. Do
  not add a Python or other build step, and do not add tooling to `content/` — it
  must stay readable by any editor or script.
- **Prerender everything.** No server runtime, no client-side data fetching. Every
  route must appear in `web/build` as HTML.
- **Build-time work is free, runtime work is not.** Highlighting, front matter, and
  indexes happen at build time. Do not ship a Markdown library to the browser.
- **Site identity has one home:** `web/src/lib/site.ts`. Nothing else may hardcode
  the title, author, or `baseUrl`.

## Content

- **Adding content must require nothing but a file.** Front matter is optional; title
  falls back to the filename, date to a `YYYY-MM-DD-` prefix then to file mtime. Do
  not reintroduce required fields — loosen, don't tighten.
- `content/pages/*.md` are pages; every other `.md` under `content/` is a post.
  Slugs come from the basename with any date prefix stripped; duplicate slugs fail
  the build.
- Non-Markdown files under `content/` are mirrored into `web/static/assets/`
  (gitignored) and served at `<base>/assets/<path>`. Names starting with `.` are
  skipped, so `content/.drafts/` never ships — and it is gitignored, so it never
  reaches the repository either.
- **Nothing writes into `content/`, ever**, and `content/` never references `web/`.

## Links and names

- **Base path discipline.** `kit.paths.base` is `/blog`, so every internal `href` in a
  component or route goes through `link()` from `$lib/content`. A hardcoded `/foo/`
  jumps to the domain root and 404s; prerendering fails the build on one. Markdown
  links are handled by the renderer — content never carries the prefix.
- **Use the words in `GLOSSARY.md`.** Add a row there before introducing a new
  concept; do not invent a synonym for something it already resolved.

## Code

- Two-space indent; single quotes; semicolons; no semicolon-free style mixing.
- Components are presentational; data loading belongs in `+page.ts` or
  `$lib/content.ts`.
- `app.css` is hand-written and organized in sections (tokens → layout → components →
  prose). Add new styles to the matching section.
- Generated paths are gitignored and must stay that way: `web/build/`,
  `web/.svelte-kit/`, `web/.vite/`, `web/static/assets/`, `*.tsbuildinfo`. Never commit
  build output and never add an exception to the ignore file.

## Documents

- **One concept per file, and `AGENTS.md` is only the index.** A rule belongs here,
  structure in `ARCHITECTURE.md`, a word in `GLOSSARY.md`, a refusal in `HATE.md`. A
  fact with no home needs a file, not a paragraph in the index.
- **Do not add a `README.md`.**
- `HATE.md` entries are decisions, not aspirations. Its last section is the stated
  exception.

## Verify before finishing

```bash
just check && just build
```

Then confirm in `web/build`: `index.html`, `posts/<slug>/index.html`, `feed.xml`,
`sitemap.xml`, `robots.txt`, `404.html`.

`web/build` has to be served, not opened from disk: module scripts and the `./_app/`
asset URLs assume HTTP, so `file://` renders unstyled. `just preview` serves exactly
what GitHub Pages serves.

Prerendering follows internal links, so a nav entry in `site.ts` without a matching
page in `content/pages/` fails the build with `404 /about/ (linked from /)`. That is
intended link validation.
