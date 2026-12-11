import { absolute, posts, site } from '$lib/content';
import type { RequestHandler } from './$types';

export const prerender = true;

const FEED_SIZE = 20;

/** Escape text for XML element content. */
function xml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Keep CDATA sections well-formed if a post ever contains `]]>`. */
function cdata(value: string): string {
  return value.replace(/]]>/g, ']]]]><![CDATA[>');
}

/** RFC 822 date, as RSS `pubDate` expects. */
function rfc822(iso: string | null): string {
  return iso ? new Date(`${iso}T00:00:00Z`).toUTCString() : '';
}

export const GET: RequestHandler = () => {
  const items = posts
    .slice(0, FEED_SIZE)
    .map((post) => {
      const link = xml(absolute(post.url));
      const categories = post.tags
        .map((tag) => `      <category>${xml(tag.name)}</category>`)
        .join('\n');
      return [
        '    <item>',
        `      <title>${xml(post.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${rfc822(post.date)}</pubDate>`,
        `      <description>${xml(post.excerpt)}</description>`,
        `      <content:encoded><![CDATA[${cdata(post.html)}]]></content:encoded>`,
        categories,
        '    </item>'
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${xml(site.title)}</title>
    <link>${xml(site.baseUrl)}/</link>
    <description>${xml(site.description)}</description>
    <language>${site.lang}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${xml(absolute('/feed.xml'))}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' }
  });
};
