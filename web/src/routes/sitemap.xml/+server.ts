import { absolute, pages, posts, tags } from '$lib/content';
import type { RequestHandler } from './$types';

export const prerender = true;

/** Every indexable URL, with an optional last-modified date. */
const entries: { url: string; lastmod?: string | null }[] = [
  { url: '/' },
  { url: '/archive/' },
  { url: '/tags/' },
  ...posts.map((post) => ({ url: post.url, lastmod: post.date })),
  ...pages.map((page) => ({ url: page.url })),
  ...tags.map((tag) => ({ url: `/tags/${tag.slug}/` }))
];

export const GET: RequestHandler = () => {
  const urls = entries
    .map(({ url, lastmod }) =>
      [
        '  <url>',
        `    <loc>${absolute(url)}</loc>`,
        lastmod ? `    <lastmod>${lastmod}</lastmod>` : '',
        '  </url>'
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n');

  const body = `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(body, {
    headers: { 'content-type': 'application/xml; charset=utf-8' }
  });
};
