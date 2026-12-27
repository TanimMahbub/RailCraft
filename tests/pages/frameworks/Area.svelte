<script>
  import { rail, railAction } from 'railcraft/svelte';

  let theme = $state('line');
  let on = $state(true);
</script>

<button id="theme" onclick={() => (theme = 'glass')}>theme</button>
<button id="remove" onclick={() => (on = false)}>remove</button>
{#if on}
  <div id="area" {@attach rail({ theme, hide: 'leave', cursor: 'grab', arrows: true })} style="height: 200px; overflow: auto">
    <div style="height: 900px">content</div>
  </div>
  <div id="second" use:railAction={{ theme }} style="height: 200px; overflow: auto">
    <div style="height: 900px">content</div>
  </div>
{/if}
