<script lang="ts">
  import PageHeader from '$lib/components/PageHeader.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import { link, posts, site, tags } from '$lib/content';
</script>

<Seo title="Tags &middot; {site.title}" path="/tags/" />

<PageHeader eyebrow="Index" title="Tags" lede="{tags.length} topics across {posts.length} posts." />

<ul class="tag-cloud">
  {#each tags as tag (tag.slug)}
    <li>
      <a class="tag tag-lg" href={link(`/tags/${tag.slug}/`)}>
        {tag.name} <span class="tag-count">{tag.count}</span>
      </a>
    </li>
  {/each}
</ul>
