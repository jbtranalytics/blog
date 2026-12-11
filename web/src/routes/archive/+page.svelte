<script lang="ts">
  import PageHeader from '$lib/components/PageHeader.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import { formatDate, link, posts, postsFor, site, years } from '$lib/content';

  const firstYear = years.length > 0 ? years[years.length - 1].year : null;
</script>

<Seo title="Archive &middot; {site.title}" path="/archive/" />

<PageHeader
  eyebrow="Index"
  title="Archive"
  lede="{posts.length} post{posts.length === 1 ? '' : 's'}{firstYear
    ? ` since ${firstYear}`
    : ''}."
/>

{#each years as archive (archive.year)}
  <section class="archive-year">
    <h2 id={String(archive.year)}>{archive.year}</h2>
    <ol class="post-rows">
      {#each postsFor(archive.posts) as post (post.slug)}
        <li>
          <a href={link(post.url)}>{post.title}</a>
          {#if post.date}
            <time datetime={post.date}>{formatDate(post.date, 'short')}</time>
          {/if}
        </li>
      {/each}
    </ol>
  </section>
{/each}
