# RailCraft

Beautiful custom scrollbars for any website. 14 themes, about 2.7 KB of JavaScript, no dependencies.

Created by [Tanim Mahbub](https://tanimmahbub.com/).

[![Fourteen scrollbars side by side: a train on its track, frosted glass, a neon tube, a zipper, a ruler and more](https://railcraft.tanimmahbub.com/themes.jpg)](https://railcraft.tanimmahbub.com/)

**[See the themes and try the playground](https://railcraft.tanimmahbub.com/)**

Guides: [React](https://railcraft.tanimmahbub.com/react/), [Vue](https://railcraft.tanimmahbub.com/vue/),
[Angular](https://railcraft.tanimmahbub.com/angular/), [Svelte](https://railcraft.tanimmahbub.com/svelte/),
[Solid](https://railcraft.tanimmahbub.com/solid/), [WordPress](https://railcraft.tanimmahbub.com/wordpress/)

- The browser still does the scrolling. Wheel, touch, keyboard, find in page and scroll snapping work as before.
- The browser also moves the handle, with scroll-driven animations, so it stays smooth on a busy page.
- Your content is not wrapped. RailCraft adds one element at the end of the scrolling box and removes it on `destroy()`.
- It notices when content or size changes. There is no refresh call to remember.
- Right-to-left, nested areas, both directions, dialogs and the whole page all work.

## Install

```sh
npm install railcraft
```

```js
import { railcraft } from 'railcraft';
import 'railcraft/railcraft.css';
import 'railcraft/themes/glass.css'; // only the themes you use

const rail = railcraft('.panel', { theme: 'glass' });

railcraft(document.body); // the scrollbar of the whole page
```

`.panel` needs a limited height, like any scrolling box.

### Without a build step

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/railcraft/dist/railcraft.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/railcraft/dist/themes/glass.css">
<script src="https://cdn.jsdelivr.net/npm/railcraft"></script>

<div data-railcraft="glass" data-rail-hide="leave" style="height: 300px; overflow: auto">…</div>
```

This also covers [WordPress](https://railcraft.tanimmahbub.com/wordpress/), Laravel, Rails, Django and anything else that prints HTML. For content that arrives later,
call `railcraft(element)`, or use the tag below, which starts by itself.

### HTML tag

```html
<rail-craft theme="glass" hide="leave" style="height: 300px">…</rail-craft>
```

It comes with the script above, or with `import 'railcraft/element'`.

### React

```jsx
import { RailCraft, useRailCraft } from 'railcraft/react';

<RailCraft theme="glass" style={{ height: 300, overflow: 'auto' }}>…</RailCraft>

// or on an element you already have
const ref = useRef(null);
useRailCraft(ref, { theme: 'glass' });
```

### Vue

```vue
<script setup>
import { RailCraft, vRail } from 'railcraft/vue';
</script>

<template>
  <RailCraft theme="glass" style="height: 300px; overflow: auto">…</RailCraft>
  <div v-rail="{ theme: 'glass' }">…</div>
</template>
```

### Angular

```ts
import { RailCraft } from 'railcraft/angular';

@Component({
  imports: [RailCraft],
  template: `<div railCraft="glass" railHide="leave" style="height: 300px; overflow: auto">…</div>`,
})
```

Add `node_modules/railcraft/dist/railcraft.css` and the theme file to `styles` in `angular.json`.

### Svelte

```svelte
<script>
  import { rail } from 'railcraft/svelte';
</script>

<div {@attach rail({ theme: 'glass' })}>…</div>
```

Before Svelte 5.29, use the action: `<div use:railAction={{ theme: 'glass' }}>`.

### Solid

```jsx
import { rail } from 'railcraft/solid';

<div ref={rail({ theme: 'glass' })}>…</div>
```

To change options later, pass a function: `ref={rail(() => ({ theme: theme() }))}`.

## Options

| Option   | Values                                                          | Starts as | What it does                                                  |
| -------- | --------------------------------------------------------------- | --------- | ------------------------------------------------------------- |
| `theme`  | any theme name                                                  | `'line'`  | How it looks                                                  |
| `hide`   | `'never'`, `'scroll'`, `'leave'`                                | `'never'` | Fades out after scrolling, or when the pointer leaves the box |
| `delay`  | milliseconds                                                    | `900`     | How long it stays after the last scroll                       |
| `cursor` | `'arrow'`, `'hand'`, `'grab'`                                   | `'arrow'` | The mouse pointer over the scrollbar                          |
| `arrows` | `true`, `false`, `'chevron'`, `'arrow'`, `'bold'`, `'triangle'` | `false`   | Arrow buttons at both ends of the scrollbar                   |

With `arrows: true`, every theme draws its own arrows: up and down on the vertical scrollbar, left and right on the
horizontal one. A name picks another shape. A click scrolls one step, and holding the button keeps scrolling.

With `'grab'`, the handle shows an open hand that closes while you drag, and the empty track shows a pointing hand.

| In             | Write                                                             |
| -------------- | ----------------------------------------------------------------- |
| HTML           | `data-rail-hide="leave" data-rail-cursor="grab" data-rail-arrows` |
| `<rail-craft>` | `hide="leave" cursor="grab" arrows`                               |
| React, Vue     | `hide="leave" cursor="grab" arrows`                               |
| Angular        | `railHide="leave" railCursor="grab" [railArrows]="true"`          |

`rail.update(options)` replaces the options. `rail.destroy()` brings the native scrollbar back.

## Themes

| Theme      | Looks like                                      |
| ---------- | ----------------------------------------------- |
| `line`     | The default. A slim pill that grows on hover    |
| `hairline` | Two pixels, until you hover                     |
| `inset`    | A pill in a carved groove                       |
| `bead`     | A bead on a wire                                |
| `dots`     | A pill on a dotted line                         |
| `steel`    | A machined bar with a grip                      |
| `glass`    | A frosted lens that blurs what passes behind it |
| `aurora`   | Changes colour on the way down                  |
| `neon`     | A lit tube for dark pages                       |
| `trail`    | Fills up as you read                            |
| `ruler`    | A scale with a needle and a percentage          |
| `railway`  | A train on its track                            |
| `zipper`   | Closed above the slider, open below             |
| `retro`    | Square, grey and proud of it                    |

`line` is part of `railcraft.css`. The others are `railcraft/themes/<name>.css`, or all of them in
`railcraft/themes/all.css`.

### Change the look

Set these on the scrolling box or on any parent. The quiet themes take their colour from your text, so they follow
your dark mode by themselves.

| Variable                             | What it sets              |
| ------------------------------------ | ------------------------- |
| `--rail-size`, `--rail-size-hover`   | Thickness                 |
| `--rail-gap`                         | Distance from the edge    |
| `--rail-inset`                       | Space at both ends        |
| `--rail-min`, `--rail-max`           | Handle length limits      |
| `--rail-radius`                      | Corner radius             |
| `--rail-color`, `--rail-color-hover` | Handle colour             |
| `--rail-track`, `--rail-track-hover` | Groove colour             |
| `--rail-arrow-size`                  | Length of an arrow button |
| `--rail-arrow-color`                 | Arrow colour              |

Themes with a fixed shape, such as `zipper`, ignore the variables that would break them.

### Make your own theme

A theme is a few lines of CSS. Both bars use it, because `inline` always means along the bar and `block` across it.

```css
rail-bars[theme='mine'] {
  --_size: 8px;
  --_wide: 12px;
}

rail-bars[theme='mine'] rail-handle::before {
  background: linear-gradient(var(--_along), gold, tomato);
}
```

```js
railcraft('.panel', { theme: 'mine' });
```

Set `--rail-live: 1` on `rail-bars` to get `--rail-progress`, a number from 0 to 1 that follows the scroll.
`trail.css` is a short example.

## Good to know

- The bar floats above the content, so give the box some padding on that side.
- A `<textarea>` cannot hold other elements. Let it grow with `field-sizing: content`, where supported, inside a box that has the bar.
- The bar is the last child of the box. A rule like `.box > :last-child` will no longer match your own last element.
- Some routers replace the whole `<body>`, such as Turbo and Astro's `<ClientRouter />`. Call `railcraft(document.body)`
  again after each page change.
- High contrast mode, printing and pages without JavaScript use the browser's own scrollbar.

## Browsers

Chrome and Edge 111, Safari 16.4 and Firefox 113, or newer. The handle runs without any scroll listener from
Chrome 115, Safari 26 and Firefox 159.

## Work on it

```sh
npm install
npm run dev          # the demo site
npm run build:site   # dist/ and site-dist/
npm test             # server rendering and theme rules
npm run test:e2e     # real browsers, after build:site and `npx playwright install`
npm run size         # fails if a file grows too big
npm run share        # draws the link previews and the banners for posts
npm run format       # one code style for every file
```

## Thanks

To [malihu custom scrollbar](https://github.com/malihu/malihu-custom-scrollbar-plugin) by Manos Malihutsakis, for the
idea that scrollbars can be beautiful, and to [OverlayScrollbars](https://github.com/KingSora/OverlayScrollbars).

## Copyright

© 2026 [Tanim Mahbub](https://tanimmahbub.com/). Free under the [MIT licence](https://github.com/TanimMahbub/RailCraft/blob/main/LICENSE).
