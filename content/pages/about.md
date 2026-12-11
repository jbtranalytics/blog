---
title: About
description: What this site is, who writes it, and how it is built.
---

I'm Josh Tran. I write about agentic systems, data platforms, and the craft of
shipping software that lasts.

## What you'll find here

Longer-form notes on the systems I build and the trade-offs behind them —
architecture decisions, debugging stories, and the occasional post about tooling
that earned its place in a workflow.

## How this site is made

- **Content** is Markdown in `web/src/content/`, with YAML front matter for the
  title, date, tags, and description.
- **A Vite plugin** turns each post into a module with pre-rendered HTML and
  Shiki-highlighted code, at build time.
- **SvelteKit** prerenders every route to static HTML. The output is a folder of
  files that any static host can serve.

## Elsewhere

Find me on [GitHub](https://github.com/jbtranalytics). For new posts, subscribe
to the [RSS feed](/feed.xml).
