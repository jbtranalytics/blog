/**
 * Site configuration. Edit this file to change the site's identity —
 * it is the only place `baseUrl` is defined, and it feeds canonical URLs,
 * the RSS feed, and the sitemap.
 */
export type NavLink = {
  title: string;
  url: string;
  external?: boolean;
};

export type Site = {
  title: string;
  tagline: string;
  description: string;
  /** Canonical origin, no trailing slash. Used for absolute URLs. */
  baseUrl: string;
  author: string;
  lang: string;
  /** Posts per page on the home route. */
  postsPerPage: number;
  nav: NavLink[];
  social: NavLink[];
};

export const site: Site = {
  title: 'jbtran analytics',
  tagline:
    'Notes on agentic systems, data platforms, and the craft of shipping software.',
  description:
    'Writing by Josh Tran about agentic systems, data platforms, and the craft of shipping software that lasts.',
  baseUrl: 'https://jbtranalytics.github.io/blog',
  author: 'Josh Tran',
  lang: 'en',
  postsPerPage: 8,
  nav: [
    { title: 'Writing', url: '/' },
    { title: 'Archive', url: '/archive/' },
    { title: 'Tags', url: '/tags/' },
    { title: 'About', url: '/about/' }
  ],
  social: [{ title: 'GitHub', url: 'https://github.com/jbtranalytics' }]
};
