<script lang="ts">
  import Seo from '$lib/components/Seo.svelte';
  import { link, site } from '$lib/content';
</script>

<Seo title="Page not found &middot; {site.title}" description="The requested page could not be found." path="/404/" />

<div class="error-page">
  <p class="error-code">404</p>
  <h1>This page has wandered off.</h1>
  <p class="page-lede">The link may be broken, or the post may have moved.</p>
  <p><a class="button" href={link('/')}>Back to the writing</a></p>
</div>
