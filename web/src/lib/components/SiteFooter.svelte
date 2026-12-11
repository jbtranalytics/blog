<script lang="ts">
  import { link, site } from '$lib/content';

  const year = new Date().getFullYear();
</script>

<footer class="site-footer">
  <div class="wrap footer-inner">
    <p>&copy; {year} {site.author || site.title}</p>
    <nav aria-label="Elsewhere">
      {#each site.social as item (item.url)}
        <a
          href={item.url}
          rel="me noopener"
          target={item.external ? '_blank' : undefined}>{item.title}</a
        >
      {/each}
      <a href={link('/feed.xml')}>RSS</a>
    </nav>
  </div>
</footer>
