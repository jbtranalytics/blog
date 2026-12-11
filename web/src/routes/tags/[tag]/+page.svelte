<script lang="ts">
  import PageHeader from '$lib/components/PageHeader.svelte';
  import PostCard from '$lib/components/PostCard.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import { link, site } from '$lib/content';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const count = $derived(data.posts.length);
</script>

<Seo
  title="Tagged {data.tag.name} &middot; {site.title}"
  path="/tags/{data.tag.slug}/"
/>

<PageHeader
  eyebrow="Tag"
  title={data.tag.name}
  lede="{count} post{count === 1 ? '' : 's'}"
/>

<div class="post-list">
  {#each data.posts as post (post.slug)}
    <PostCard {post} />
  {/each}
</div>

<p class="back-link"><a href={link('/tags/')}>&larr; All tags</a></p>
