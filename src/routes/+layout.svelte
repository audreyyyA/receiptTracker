<script>
  import "../app.css";
  import favicon from "$lib/assets/favicon.svg";

  let { children } = $props();
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

<div class="grid grid-flow-row p-14 gap-3 w-[70%]">
  {@render children()}
</div>
