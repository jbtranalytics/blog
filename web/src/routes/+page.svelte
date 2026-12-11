<script lang="ts">
  import Pagination from '$lib/components/Pagination.svelte';
  import PostCard from '$lib/components/PostCard.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import { pageSlice, posts, site, totalPages } from '$lib/content';

  const items = pageSlice(1);
</script>

<Seo title={site.title} description={site.description} path="/" />

<section class="hero">
  <h1 class="hero-title">{site.title}</h1>
  {#if site.tagline}<p class="hero-tagline">{site.tagline}</p>{/if}
</section>

{#if items.length > 0}
  <div class="post-list">
    {#each items as post (post.slug)}
      <PostCard {post} />
    {/each}
  </div>
  <Pagination page={1} {totalPages} />
{:else}
  <p class="empty">
    No posts yet ({posts.length} published). Create one with
    <code>just new "My first post"</code>.
  </p>
{/if}
