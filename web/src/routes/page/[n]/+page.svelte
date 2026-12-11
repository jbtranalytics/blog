<script lang="ts">
  import Pagination from '$lib/components/Pagination.svelte';
  import PostCard from '$lib/components/PostCard.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import { site, totalPages } from '$lib/content';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<Seo title="Page {data.page} &middot; {site.title}" path="/page/{data.page}/" />

<header class="page-header">
  <p class="eyebrow">Archive</p>
  <h1>Page {data.page}</h1>
  <p class="page-lede">More writing, newest first.</p>
</header>

<div class="post-list">
  {#each data.posts as post (post.slug)}
    <PostCard {post} />
  {/each}
</div>

<Pagination page={data.page} {totalPages} />
