<script lang="ts">
  import type { Document } from '$lib/content';
  import { formatDate, link } from '$lib/content';
  import TagList from './TagList.svelte';

  let { post }: { post: Document } = $props();
</script>

<article class="post-card">
  <header>
    <h2 class="post-card-title"><a href={link(post.url)}>{post.title}</a></h2>
    <p class="meta">
      {#if post.date}
        <time datetime={post.date}>{formatDate(post.date, 'long')}</time>
      {/if}
      <span class="meta-dot" aria-hidden="true">&middot;</span>
      <span>{post.minutes} min read</span>
    </p>
  </header>
  {#if post.excerpt}
    <p class="post-card-excerpt">{post.excerpt}</p>
  {/if}
  <TagList tags={post.tags} />
</article>
