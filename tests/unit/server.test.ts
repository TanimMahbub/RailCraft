import { createElement } from 'react';
import { renderToString as renderReact } from 'react-dom/server';
import { expect, test } from 'vitest';
import { createSSRApp, h, withDirectives } from 'vue';
import { renderToString as renderVue } from 'vue/server-renderer';

// These run in plain Node, where `document` and `window` do not exist.

test('every entry can be imported on a server', async () => {
  expect(typeof document).toBe('undefined');
  expect((await import('../../src/index')).railcraft).toBeTypeOf('function');
  expect((await import('../../src/element')).RailCraftElement).toBeTypeOf('function');
  expect((await import('../../src/svelte')).rail).toBeTypeOf('function');
  expect((await import('../../src/solid')).rail).toBeTypeOf('function');
});

test('React renders the box with its flag, so the native scrollbar never flashes', async () => {
  const { RailCraft } = await import('../../src/react');
  const html = renderReact(createElement(RailCraft, { as: 'section', theme: 'glass', className: 'a' }, 'hi'));
  expect(html).toBe('<section data-railcraft="glass" class="a">hi</section>');
});

test('Vue does the same, as a component and as a directive', async () => {
  const { RailCraft, vRail } = await import('../../src/vue');
  const component = createSSRApp({ render: () => h(RailCraft, { theme: 'glass', class: 'a' }, () => 'hi') });
  expect(await renderVue(component)).toContain('data-railcraft="glass"');
  const directive = createSSRApp({ render: () => withDirectives(h('div'), [[vRail, { theme: 'dots' }]]) });
  expect(await renderVue(directive)).toBe('<div data-railcraft="dots"></div>');
});
