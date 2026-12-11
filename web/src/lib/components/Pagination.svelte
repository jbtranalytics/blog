<script lang="ts">
  import { link } from '$lib/content';

  let { page, totalPages }: { page: number; totalPages: number } = $props();

  const url = (number: number): string =>
    link(number <= 1 ? '/' : `/page/${number}/`);
</script>

{#if totalPages > 1}
  <nav class="pagination" aria-label="Pagination">
    {#if page > 1}
      <a class="pagination-link" href={url(page - 1)} rel="prev">&larr; Newer</a>
    {:else}
      <span class="pagination-link is-disabled">&larr; Newer</span>
    {/if}

    <span class="pagination-status">Page {page} of {totalPages}</span>

    {#if page < totalPages}
      <a class="pagination-link" href={url(page + 1)} rel="next">Older &rarr;</a>
    {:else}
      <span class="pagination-link is-disabled">Older &rarr;</span>
    {/if}
  </nav>
{/if}
