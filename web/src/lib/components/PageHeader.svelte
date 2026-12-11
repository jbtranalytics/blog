<script lang="ts">
  let {
    eyebrow = '',
    title,
    lede = ''
  }: { eyebrow?: string; title: string; lede?: string } = $props();
</script>

<header class="page-header">
  {#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
  <h1>{title}</h1>
  {#if lede}<p class="page-lede">{lede}</p>{/if}
</header>
