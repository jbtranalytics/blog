---
title: Markdown kitchen sink
date: 2026-12-04
description: Every Markdown element the renderer supports, on one page, so regressions are obvious.
tags: [meta, markdown]
---

This post exists to exercise the renderer. If something below looks wrong, the
stylesheet or the Markdown plugin is the culprit — not the prose.

## Text and inline elements

Regular text with **bold**, *italic*, ~~strikethrough~~, `inline code`, a
[link to the archive](/archive/), and an autolink: https://example.com.

## Lists

1. Ordered lists
2. Keep their numbering
3. Even when the source numbers are sloppy

- Unordered lists
  - nest with two spaces
  - and keep their bullets consistent

## Code

Inline code uses a mono stack with a subtle border. Fenced blocks are
highlighted with Shiki at build time:

```js
/** Build a document from a glob key and its module. */
function toDocument(path, module, kind) {
  const stem = path.split('/').pop().replace(/\.md$/, '');
  const dated = /^(\d{4}-\d{2}-\d{2})-?(.+)$/.exec(stem);
  return {
    slug: slugify(dated ? dated[2] : stem),
    date: module.metadata.date ?? dated?.[1] ?? null,
    html: module.html
  };
}
```

Fences without a language are shown as plain text:

```
no highlighting here
just bytes
```

## Tables

| Feature      | Where it lives          | Notes                          |
| ------------ | ----------------------- | ------------------------------ |
| Front matter | `web/markdown.js`       | `gray-matter`, parsed at build |
| Markdown     | `web/markdown.js`       | `markdown-it` + Shiki          |
| Routing      | `web/src/routes/`       | Prerendered by SvelteKit       |

## Quotes and rules

> A blockquote gets a serif face and an accent rule so it reads as an aside
> rather than as body copy.

---

## What is not supported

The renderer is deliberately small: no footnotes, no task lists, no custom
containers. Add a `markdown-it` plugin in `web/markdown.js` if you need one.
