/** The code samples in the Setup section. */
export const setup: Record<string, string> = {
  JavaScript: `import { railcraft } from 'railcraft';
import 'railcraft/railcraft.css';
import 'railcraft/themes/glass.css';

const rail = railcraft('.panel', { theme: 'glass', hide: 'leave', arrows: true });

// The whole page
railcraft(document.body);`,
  'Script tag': `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/railcraft/dist/railcraft.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/railcraft/dist/themes/glass.css">
<script src="https://cdn.jsdelivr.net/npm/railcraft"></script>

<div data-railcraft="glass" data-rail-hide="leave" style="height: 300px; overflow: auto">
  …
</div>`,
  'HTML tag': `<!-- After the script tag, or import 'railcraft/element' -->
<rail-craft theme="glass" hide="leave" style="height: 300px">
  …
</rail-craft>`,
  React: `import { RailCraft } from 'railcraft/react';
import 'railcraft/railcraft.css';
import 'railcraft/themes/glass.css';

<RailCraft theme="glass" hide="leave" style={{ height: 300, overflow: 'auto' }}>
  …
</RailCraft>

// Or on an element you already have
const ref = useRef(null);
useRailCraft(ref, { theme: 'glass' });`,
  Vue: `<script setup>
import { RailCraft, vRail } from 'railcraft/vue';
import 'railcraft/railcraft.css';
import 'railcraft/themes/glass.css';
</script>

<template>
  <RailCraft theme="glass" hide="leave" style="height: 300px; overflow: auto">…</RailCraft>

  <!-- Or on an element you already have -->
  <div v-rail="{ theme: 'glass' }">…</div>
</template>`,
  Angular: `// Add railcraft.css and the theme to "styles" in angular.json
import { RailCraft } from 'railcraft/angular';

@Component({
  imports: [RailCraft],
  template: \`
    <div railCraft="glass" railHide="leave" style="height: 300px; overflow: auto">…</div>
  \`,
})
export class Panel {}`,
  Svelte: `<script>
  import { rail } from 'railcraft/svelte';
  import 'railcraft/railcraft.css';
  import 'railcraft/themes/glass.css';
</script>

<div {@attach rail({ theme: 'glass', hide: 'leave' })} style="height: 300px; overflow: auto">
  …
</div>`,
  Solid: `import { rail } from 'railcraft/solid';
import 'railcraft/railcraft.css';
import 'railcraft/themes/glass.css';

<div ref={rail({ theme: 'glass', hide: 'leave' })} style="height: 300px; overflow: auto">
  …
</div>`,
};
