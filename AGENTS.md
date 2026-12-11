# Blog — agent notes

A static blog in two halves:

- **`content/`** — a plain library of Markdown. No toolchain, no build step.
- **`web/`** — the only build. SvelteKit + Vite, prerendered into `web/build`,
  deployed to GitHub Pages.

## Three files, three jobs

| File | Holds | Read it for |
| ---- | ----- | ----------- |
| `AGENTS.md` (this) | the rules | what to do, what not to do, commands, ownership |
| [`GLOSSARY.md`](./GLOSSARY.md) | the vocabulary | one word per concept, plus the disambiguation table for the words this repository overloads — *page* (content page vs index page vs route component), *document* (content vs site vs DOM global), *url* (path vs `link()` vs `absolute()`), *base* (path vs URL), *meta*, *tag*, *asset* |
| [`HATE.md`](./HATE.md) | the refusals | what we will not build, and the reason — read it before proposing a feature, because the answer is often already no |

Read the glossary before naming a variable, a component, a heading, or a commit,
and add a row there **before** introducing a new concept. Do not invent a synonym
for something it already resolved.

**There is no `README.md`, deliberately.** It did five jobs at once — quick start,
writing a post, previewing, deploying, layout — which is exactly the overload
`GLOSSARY.md` exists to prevent. The rules, commands, and layout live here; the
vocabulary lives there; the prose lives in `content/`; the refusals live in
`HATE.md`. Do not reintroduce a README to restate any of it.

## Ground rules

- **One toolchain, and it lives in `web/`.** TypeScript, Svelte, JavaScript only.
  Do not add a Python (or other) build step, and do not add tooling to
  `content/` — it must stay readable by any editor or script.
- **Content flows one way.** The renderer reads `content/`; `content/` never
  knows the renderer exists. No generated files, config, or metadata are written
  into it.
- **Prerender everything.** No server runtime, no client-side data fetching.
  Every route must appear in `web/build` as HTML.
- **Build-time work is free, runtime work is not.** Highlighting, front matter,
  and indexes happen at build time. Do not ship Markdown libraries to the browser.
- **The site config is `web/src/lib/site.ts`.** Nothing else may hardcode the
  site title, author, or `baseUrl`.

## Ownership

The split is absolute — do not blur it.

| Thing | Owned by | Notes |
| ----- | -------- | ----- |
| Page bodies, images, files | `content/` | Inert data. Zero logic, zero config, no build step. |
| Front matter | `content/` | Declarative metadata only (`title`, `date`, `tags`, `description`, `draft`). |
| Parsing, Markdown → HTML, highlighting | `web/content-plugin.ts` | All logic. |
| URLs, routing, layout, nav, chrome | `web/src/routes/`, `web/src/lib/site.ts` | All logic. |
| Feed, sitemap, robots | `web/src/routes/*/+server.ts` | All logic, prerendered. |
| Publishing | git + GitHub Actions | There is no CMS and no write path. |

Consequences to keep true:

- **Nothing writes into `content/`.** The only disk writes in the whole repo are
  into `web/static/assets/` (the gitignored asset mirror) — always inside the
  renderer, never the library.
- **There is no create/edit mechanism.** No admin UI, no API, no form actions:
  every endpoint is a prerendered `GET`. Adding or changing a post means a commit.
- **`content/` is not the whole page.** It is every page *body*; header, footer,
  nav links, site identity, tags index, and archive are renderer-side.

## Commands

```bash
just install  # pnpm install — Node 22+, pnpm 12+, no Python anywhere
just dev      # http://localhost:5173/blog/
just build    # pnpm build → web/build
just preview  # serve web/build at http://localhost:4173/blog/
just check    # svelte-check (must report 0 errors)
just new "Title" tag1,tag2
just clean    # remove web/build and web/.svelte-kit
just stat     # git status + diff --stat
just commit "message"   # stage everything and commit a timestamped savepoint
```

`just` is a convenience wrapper; `cd web && pnpm <recipe>` does the same thing.

The `/blog/` suffix is real locally too. `kit.paths.base` is `/blog`, so a bare
`localhost:5173/` is a 404 in dev, in preview, and on GitHub Pages alike.

Point the build at another library with `BLOG_CONTENT_DIR=/path/to/content`.

## Where things live

| Concern                 | File                                    |
| ----------------------- | --------------------------------------- |
| Content library         | `content/` — `pages/` holds pages, every other `.md` is a post; non-Markdown files are assets |
| Vocabulary              | `GLOSSARY.md` (read it with this file)  |
| Task runner             | `Justfile`                              |
| Content → virtual module| `web/content-plugin.ts`                 |
| Virtual module types    | `web/src/blog-content.d.ts`             |
| Asset mirror (generated)| `web/static/assets/`                    |
| Site indexing           | `web/src/lib/content.ts`                |
| Site identity           | `web/src/lib/site.ts`                   |
| Routing / prerender     | `web/src/routes/`, `web/svelte.config.js` |
| Styling                 | `web/src/app.css` (**prose** classes)   |
| Feed / sitemap / robots | `web/src/routes/*/+server.ts`           |
| Prerendered output      | `web/build` — generated, never edited   |

## Conventions

- Two-space indent; single quotes; semicolons; no semicolons-free style mixing.
- **Adding content must require nothing but a file.** Front matter is optional;
  title falls back to the filename, date to a `YYYY-MM-DD-` prefix then to file
  mtime. Do not reintroduce required fields — loosen, don't tighten.
- `content/pages/*.md` → pages; every other `.md` under `content/` → posts.
  Slugs come from the basename with any date prefix stripped; duplicate slugs
  fail the build.
- Non-Markdown files under `content/` are mirrored into `web/static/assets/`
  (gitignored) and served at `/assets/<path>`; relative image links in a post are
  rewritten against that post's own file. Names starting with `.` are skipped, so
  `content/.drafts/` never ships — and it is gitignored, so it never reaches the
  repository either.
- **Base path discipline.** The site is deployed at
  `https://jbtranalytics.github.io/blog/`, so `kit.paths.base` is `/blog`. Any
  internal `href` in a component or route must go through `link()` from
  `$lib/content`; hardcoded `/foo/` jumps to the domain root and 404s. Markdown
  links are handled by the renderer — content never carries the prefix.
- Components are presentational; data loading belongs in `+page.ts` or
  `$lib/content.ts`.
- `app.css` is hand-written and organized in sections (tokens → layout →
  components → prose). Add new styles to the matching section.
- Generated paths are gitignored and must stay that way: `web/build/`,
  `web/.svelte-kit/`, `web/.vite/`, `web/static/assets/`, `*.tsbuildinfo`. Never
  commit build output and never add an exception to the ignore file.

## Verify before finishing

```bash
just check && just build
```

Then confirm in `web/build`: `index.html`, `posts/<slug>/index.html`,
`feed.xml`, `sitemap.xml`, `robots.txt`, `404.html`.

`web/build` has to be served, not opened from disk: module scripts and the
`./_app/` asset URLs assume HTTP, so `file://` renders unstyled. `just preview`
serves exactly what GitHub Pages serves.

Note: prerendering follows internal links, so a nav entry in `site.ts` without a
matching page in `content/pages/` fails the build with
`404 /about/ (linked from /)`. That is intended link validation.
