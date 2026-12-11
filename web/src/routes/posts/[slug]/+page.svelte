<script lang="ts">
  import PostNav from '$lib/components/PostNav.svelte';
  import Seo from '$lib/components/Seo.svelte';
  import TagList from '$lib/components/TagList.svelte';
  import { absolute, formatDate, site } from '$lib/content';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  const post = $derived(data.post);

  const jsonLd = $derived(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      author: site.author ? { '@type': 'Person', name: site.author } : undefined,
      publisher: { '@type': 'Organization', name: site.title },
      mainEntityOfPage: { '@type': 'WebPage', '@id': absolute(post.url) },
      keywords: post.tags.map((tag) => tag.name).join(', ') || undefined
    })
  );
</script>

<Seo
  title="{post.title} &middot; {site.title}"
  description={post.excerpt}
  path={post.url}
  type="article"
/>

<svelte:head>
  {#if post.date}<meta property="article:published_time" content={post.date} />{/if}
  {#each post.tags as tag (tag.slug)}
    <meta property="article:tag" content={tag.name} />
  {/each}
  {@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<article class="post">
  <header class="post-header">
    <p class="meta">
      {#if post.date}
        <time datetime={post.date}>{formatDate(post.date, 'long')}</time>
      {/if}
      <span class="meta-dot" aria-hidden="true">&middot;</span>
      <span>{post.minutes} min read</span>
    </p>
    <h1 class="post-title">{post.title}</h1>
    {#if post.description}
      <p class="post-subtitle">{post.description}</p>
    {/if}
    <TagList tags={post.tags} />
  </header>

  <div class="post-body prose">
    {@html post.html}
  </div>

  <footer class="post-footer">
    <PostNav newer={data.newer} older={data.older} />
  </footer>
</article>
