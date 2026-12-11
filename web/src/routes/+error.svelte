<script lang="ts">
  import { page } from '$app/state';
  import Seo from '$lib/components/Seo.svelte';
  import { link } from '$lib/content';

  const title = $derived(
    page.status === 404 ? 'This page has wandered off.' : 'Something went wrong.'
  );
</script>

<Seo title="{page.status} &middot; Error" path={page.url.pathname} />

<div class="error-page">
  <p class="error-code">{page.status}</p>
  <h1>{title}</h1>
  <p class="page-lede">{page.error?.message ?? 'An unexpected error occurred.'}</p>
  <p><a class="button" href={link('/')}>Back to the writing</a></p>
</div>
