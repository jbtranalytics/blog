import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

import svelteConfig from './svelte.config.js';
import { content } from './content-plugin';

export default defineConfig({
  plugins: [
    // The content library lives outside this project (default ../content);
    // BLOG_CONTENT_DIR points the build at another directory. `base` mirrors
    // kit.paths.base so links inside Markdown get the deploy prefix.
    content({
      dir: process.env.BLOG_CONTENT_DIR,
      base: svelteConfig.kit?.paths?.base
    }),
    sveltekit()
  ],
  server: {
    port: 5173
  }
});
