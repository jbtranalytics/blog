<script lang="ts">
  import { base } from '$app/paths';
  import { page } from '$app/state';
  import { link, site } from '$lib/content';
  import { toggleTheme } from '$lib/theme';

  const here = $derived(page.url.pathname.slice(base.length) || '/');
  const isActive = (url: string): boolean =>
    url === '/' ? here === '/' : here.startsWith(url);
</script>

<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href={link('/')}>
      <span class="brand-mark" aria-hidden="true">&#9670;</span>
      <span class="brand-text">{site.title}</span>
    </a>

    <nav class="site-nav" aria-label="Primary">
      {#each site.nav as item (item.url)}
        <a href={link(item.url)} aria-current={isActive(item.url) ? 'page' : undefined}>{item.title}</a>
      {/each}
    </nav>

    <button
      class="theme-toggle"
      type="button"
      onclick={toggleTheme}
      aria-label="Switch colour theme"
      title="Switch colour theme"
    >
      <svg class="icon icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4.5"></circle>
        <path
          d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"
        ></path>
      </svg>
      <svg class="icon icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"></path>
      </svg>
    </button>
  </div>
</header>
