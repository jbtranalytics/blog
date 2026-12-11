# HATE.md — what this project refuses to do

> **The rules are in [`RULES.md`](./RULES.md). The words are in
> [`GLOSSARY.md`](./GLOSSARY.md).** This file is neither, and
> [`AGENTS.md`](./AGENTS.md) is only the index of what is where. This is the
> *rejection log*: the things we have decided not to do, and the reason, so nobody
> reintroduces one later because "every project has it".
>
> Each entry names a smell you can point at in a diff. Hate the pattern, never the
> person. If the code violates an entry, one of them is wrong — fix the code or
> delete the entry. The last section is the exception: it is honest about what we
> hate and still do.

## Names

### `README.md`

The most overloaded filename in software: GitHub renders it, npm ships it, Docker
copies it, and no two projects mean the same thing by it. Here it meant quick
start + writing + previewing + deploying + layout — five concepts, one name. It is
deleted. Rules went to `RULES.md`, words to `GLOSSARY.md`, prose to `content/`.

**Smell:** a file whose only qualification is that a tool assumes it exists.

### A file named after a convention instead of a concept

`CONTRIBUTING.md`, `NOTES.md`, `MISC.md`, `docs/`. Name the file for what is inside
it — `GLOSSARY.md`, `HATE.md` — or do not create it.

**Smell:** you cannot say what the file holds without "it's where we put…".

### Context in `AGENTS.md`

An index that quietly becomes a manual. `AGENTS.md` lists files and says what is in
them; the rules are in `RULES.md`, the structure in `ARCHITECTURE.md`. The moment the
index explains *why* something is the way it is, it competes with the file it points
at, and the two start to drift.

**Smell:** a bullet in `AGENTS.md` you cannot rewrite as "see `<file>`".

### Two words for one thing

`page` meant three things here. `document` meant three more. That is how a bug gets
written that reads like correct code. `GLOSSARY.md` is the fix; inventing a synonym
is how it comes back.

**Smell:** a comment explaining which *kind* of thing a variable holds.

## Toolchains

### A second toolchain

Python lived here. It generated the same HTML that SvelteKit now generates, and it
duplicated every rule: two formatters, two dependency graphs, two ways to run the
build. Roughly 2,000 lines, deleted. One toolchain, in `web/`, TypeScript only.

**Smell:** two lockfiles for one website.

### A "just in case" runtime

Node installed for a Markdown file. Python installed to copy images. A tool nobody
can name the use of is a second toolchain waiting for its first justification.

**Smell:** a `which` check in CI that nothing would fail without.

### A build step in the content library

`content/` is data. The moment it holds a script, a config, or a generated file,
it is a second project that happens to share a repository.

**Smell:** anything under `content/` that is not prose, an asset, or gitignored.

### A `.gitignore` imported from another language

230 lines of `__pycache__`, `*.pyc`, `.pytest_cache`, `.ruff_cache` — in a repo
with no Python. It is 84 lines now, and every one of them matches a file that
could exist.

**Smell:** an ignore rule you cannot connect to a path.

## Publishing

### A CMS

A handful of Markdown files do not need a database, a login, a WYSIWYG, or schema
migrations. Publishing is a commit; git is the CMS.

**Smell:** an endpoint that writes.

### An admin UI, an upload form, a "draft" button

The moment there is a write path, `content/` stops being inert and becomes a
runtime dependency with a security surface.

**Smell:** `POST`, `PUT`, or `DELETE` anywhere in `web/`.

### A database for a blog

SQLite counts. So does "just a small JSON file the build reads from". The file tree
already is the index.

**Smell:** a backup strategy for prose that is in git.

### A dependency for something a commit does better

Comments, analytics, search, a newsletter. Each one is a service, a tracker, and a
reason the site breaks when someone else's server does.

**Smell:** a `<script>` from a domain you do not own.

## Build and runtime

### Runtime work that could have been build time

Highlighting, front matter, tag counts, excerpts, reading time — all of it is
frozen into HTML here. The browser receives HTML and a stylesheet.

**Smell:** a Markdown library in the client bundle.

### A hardcoded path that ignores the deploy root

Every internal link goes through `link()`, because `/about/` is not
`/blog/about/` on project pages. Prerendering fails the build on any link that skips
the base, which is free validation with no test suite.

**Smell:** `href="/something"` in a component.

### Required front matter

Title falls back to the filename, date to a `YYYY-MM-DD-` prefix then to file
mtime, description to the first paragraph. Adding a post must cost exactly one
file.

**Smell:** a build error telling a writer to fill in a field.

### Opening the build from disk

`web/build` needs a server: module scripts and `./_app/` URLs assume HTTP. Run
`just preview`, every time.

**Smell:** a screenshot where the CSS did not load.

### A second source of truth for the site's identity

Title, tagline, `baseUrl`, nav, social links, posts per page: all in
`web/src/lib/site.ts`. Duplicating one into a template or a meta tag is how a
`baseUrl` gets fixed in one place and stale in another.

**Smell:** the site title typed twice.

## Features

### A table of contents

For three headings. It is a second navigation for a scroll bar that already
exists.

**Smell:** a heading-anchor plugin.

### The widget checklist

Copy-code buttons, anchor links, footnotes, task lists, progress bars. Each is a
dependency, a style, and an inconsistency the day one of them breaks.

**Smell:** a Markdown plugin chosen before the post that needed it.

### A test suite that tests the framework

The build is the test: a link to a missing page fails it, a duplicate slug fails
it, a nav entry without a page fails it. A unit test asserting
`slugify('A b') === 'a-b'` proves only that the test was written.

**Smell:** a test that would still pass if the feature were deleted.

## Things we hate and still do

Honesty beats consistency. These are open, not solved:

- **Raw HTML is enabled.** `markdown-it` runs with `html: true`, so a post can inject
  markup. Fine for one author; a hole the day there are two. The fix is a single
  flag.
- **Undated posts sort by file mtime.** On a fresh CI checkout that is the checkout
  time, so ordering can move under you. The build warns; it should probably fail.
- **Two collisions are still live in the code:** `pageSlice(page)` and `totalPages`
  use *page* for the index-page number, and `content.ts` names variables `document`,
  shadowing the DOM global. Both are documented in `GLOSSARY.md` and neither is
  renamed yet.
- **This file exists.** A list of what we refuse is one refactor away from being a
  list of what we do. If an entry here has to be defended twice, it is a rule — move
  it to `RULES.md`.

