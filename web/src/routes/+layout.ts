// The whole site is static: prerender every route at build time.
export const prerender = true;

// Emit directory-style URLs (`/posts/foo/index.html`), which is what
// GitHub Pages serves most reliably.
export const trailingSlash = 'always';
