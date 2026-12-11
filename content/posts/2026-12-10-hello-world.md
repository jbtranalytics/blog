---
title: Hello, world
date: 2026-12-10
description: Why this site exists, how it is built, and what to expect from it.
tags: [meta, writing]
---

This is the first post. Write Markdown, run one command, get a folder of static
files that GitHub Pages can serve.

## Why a static site

A blog is mostly text, and text does not need a server. Compiling ahead of time
means the pages arrive as complete HTML, hosting is a directory of files, and
nothing can rot because there is no runtime to patch.

## How it is made

There is one toolchain and one build step.

1. **Markdown** lives in `web/src/content/`. Front matter supplies the title,
   date, tags, and description.
2. **A Vite plugin** (`web/markdown.js`) turns each file into a module exporting
   `metadata`, `html`, and a word count. Code is highlighted at build time with
   Shiki, so the browser ships no highlighting JavaScript.
3. **SvelteKit** reads those modules and prerenders every route with
   `adapter-static`. The output lands in `web/build`.

> The point of the build is that the browser receives finished HTML. JavaScript
> only adds the theme toggle and client-side navigation.

## Publishing a post

Add a file with front matter, then build:

```bash
just dev      # preview at localhost:5173
just build    # write web/build
```

Filenames may start with a date (`2026-12-10-hello-world.md`) or declare one in
front matter — either way it becomes the post's publication date.
