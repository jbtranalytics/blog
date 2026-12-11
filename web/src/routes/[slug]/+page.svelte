<script lang="ts">
  import Seo from '$lib/components/Seo.svelte';
  import { site } from '$lib/content';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<Seo
  title="{data.page.title} &middot; {site.title}"
  description={data.page.excerpt}
  path={data.page.url}
/>

<article class="post">
  <header class="post-header">
    <h1 class="post-title">{data.page.title}</h1>
    {#if data.page.description}
      <p class="post-subtitle">{data.page.description}</p>
    {/if}
  </header>
  <div class="post-body prose">
    {@html data.page.html}
  </div>
</article>
