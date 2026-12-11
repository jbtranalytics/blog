<script lang="ts">
  import type { Tag } from '$lib/content';
  import { link } from '$lib/content';

  let { tags }: { tags: Tag[] } = $props();
</script>

{#if tags.length > 0}
  <ul class="tag-list">
    {#each tags as tag (tag.slug)}
      <li><a class="tag" href={link(`/tags/${tag.slug}/`)}>{tag.name}</a></li>
    {/each}
  </ul>
{/if}
