import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  kit: {
    // Every route is prerendered, so the whole site is plain files that
    // GitHub Pages can serve straight from `web/build`.
    adapter: adapter({
      pages: 'build',
      assets: 'build',
      precompress: false,
      strict: true
    }),
    paths: {
      // GitHub project pages serve the site at https://<user>.github.io/blog/.
      // Set to '' when a custom domain serves the site at the root.
      base: '/blog',
      // Relative asset URLs: the site also works from a project subpath and
      // from `file://` without extra config. Canonical URLs stay absolute
      // (site.baseUrl). Both are applied correctly by SvelteKit.
      relative: true
    },
    prerender: {
      entries: ['*'],
      handleHttpError: 'fail',
      // `/page/[n]` is only prerendered for pages 2..n, so it is legitimately
      // absent while a site has fewer posts than `posts_per_page`.
      handleUnseenRoutes: 'ignore'
    }
  }
};

export default config;
