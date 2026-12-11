<script lang="ts">
  import { absolute, site } from '$lib/content';

  let {
    title,
    description = '',
    path,
    type = 'website'
  }: {
    title: string;
    description?: string;
    path: string;
    type?: string;
  } = $props();

  const url = $derived(absolute(path));
  const summary = $derived(description || site.description);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={summary} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content={type} />
  <meta property="og:site_name" content={site.title} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={summary} />
  <meta property="og:url" content={url} />
  <meta property="og:locale" content={site.lang} />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={summary} />
</svelte:head>
