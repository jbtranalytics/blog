<script lang="ts">
  import type { Document } from '$lib/content';
  import { link } from '$lib/content';

  let { newer = null, older = null }: { newer?: Document | null; older?: Document | null } =
    $props();
</script>

{#if newer || older}
  <nav class="post-nav" aria-label="More posts">
    {#if newer}
      <a class="post-nav-link" href={link(newer.url)} rel="prev">
        <span class="post-nav-label">&larr; Newer</span>
        <span class="post-nav-title">{newer.title}</span>
      </a>
    {/if}
    {#if older}
      <a class="post-nav-link post-nav-next" href={link(older.url)} rel="next">
        <span class="post-nav-label">Older &rarr;</span>
        <span class="post-nav-title">{older.title}</span>
      </a>
    {/if}
  </nav>
{/if}
