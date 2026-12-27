import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/spline-sans-mono/latin-400.css';
import { railcraft, type RailOptions } from '../src/index';
import '../src/railcraft.css';
import { panels } from './panels';
import { panorama } from './panorama';
import { setup } from './setup';

import.meta.glob('../src/themes/*.css', { eager: true });

declare const __SIZES__: Record<string, number>;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kb = (bytes: number) => (bytes < 1000 ? `${bytes} bytes` : `${(bytes / 1000).toFixed(1)} KB`);

// The numbers in the text
document.querySelectorAll<HTMLElement>('[data-size]').forEach((el) => (el.textContent = kb(__SIZES__[el.dataset.size!])));
document.querySelectorAll('[data-count]').forEach((el) => (el.textContent = `${panels.length}`));

// The page's own scrollbar
const pageRail = railcraft(document.body);

// The landscape
const land = $('panorama');
land.innerHTML = panorama();
railcraft(land, { theme: 'express' });

if (!calm) {
  // The train pulls out of the station once, unless somebody touches it first.
  let start = 0;
  let running = true;
  const stop = () => (running = false);
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((name) =>
    land.addEventListener(name, stop, { once: true, passive: true }),
  );
  const step = (now: number) => {
    if (!running) return;
    start ||= now;
    const t = Math.min(1, (now - start) / 3800);
    land.scrollLeft = (land.scrollWidth - land.clientWidth) * 0.16 * (1 - (1 - t) ** 3);
    if (t < 1) requestAnimationFrame(step);
  };
  setTimeout(() => requestAnimationFrame(step), 500);
}

// Themes
const gallery = $('panels');
for (const { theme, note, html } of panels) {
  const figure = document.createElement('figure');
  const size = theme === 'line' ? 'Built in' : `${__SIZES__[theme]} bytes`;
  figure.innerHTML = `<div class="panel ${theme}" tabindex="0" aria-label="${theme} theme sample">${html}</div>
    <figcaption><b>${theme}</b><span>${note}</span><small>${size}</small><button type="button">Use on this page</button></figcaption>`;
  gallery.append(figure);
  const area = figure.querySelector<HTMLElement>('.panel')!;
  railcraft(area, { theme });
  // Some themes only show what they do once they are on the way.
  if (['glass', 'zipper', 'aurora', 'trail', 'steel'].includes(theme)) {
    area.scrollTop = (area.scrollHeight - area.clientHeight) * 0.4;
  }
  const button = figure.querySelector('button')!;
  button.addEventListener('click', () => use(theme));
  button.dataset.theme = theme;
}

function use(theme: string) {
  pageRail.update({ theme });
  document.documentElement.dataset.bar = theme;
  gallery.querySelectorAll('button').forEach((button) => {
    const on = button.dataset.theme === theme;
    button.setAttribute('aria-pressed', `${on}`);
    button.textContent = on ? 'On this page now' : 'Use on this page';
  });
}
// On a phone the train would cover the text.
use(matchMedia('(width < 700px)').matches ? 'line' : 'railway');

// Code blocks
const escape = (text: string) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

function showCode(host: HTMLElement, blocks: string[]) {
  host.innerHTML = blocks
    .map((code) => `<div class="block"><button type="button">Copy</button><pre tabindex="0">${escape(code)}</pre></div>`)
    .join('');
  host.querySelectorAll<HTMLElement>('.block').forEach((block, i) => {
    block.querySelector('button')!.dataset.copy = blocks[i];
    railcraft(block.querySelector('pre')!, { theme: 'hairline' });
  });
}

document.addEventListener('click', async ({ target }) => {
  const button = (target as HTMLElement).closest<HTMLElement>('[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.copy!);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Press Ctrl+C';
  }
  setTimeout(() => (button.textContent = 'Copy'), 1600);
});

// Playground
const form = $<HTMLFormElement>('controls');
const sheet = $('sheet');
const stage = $('stage');
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
field('theme').innerHTML = panels.map(({ theme }) => `<option>${theme}</option>`).join('');
sheet.innerHTML = `<div>${panels
  .filter(({ theme }) => ['line', 'trail', 'aurora', 'bead'].includes(theme))
  .map(({ html }) => html)
  .join('')}</div>`;

/** Controls the person moved. Everything else stays with the theme. */
const touched = new Set<string>();

function play() {
  const value = (name: string) => field(name).value;
  const css: [string, string][] = [];
  if (touched.has('size')) {
    css.push(['--rail-size', `${value('size')}px`], ['--rail-size-hover', `${+value('size') + 4}px`]);
  }
  if (touched.has('gap')) css.push(['--rail-gap', `${value('gap')}px`]);
  if (touched.has('color')) css.push(['--rail-color', value('color')], ['--rail-color-hover', value('color')]);

  sheet.style.cssText = css.map(([name, set]) => `${name}:${set}`).join(';');
  sheet.dir = field('rtl').checked ? 'rtl' : 'ltr';
  sheet.classList.toggle('wide', field('wide').checked);
  stage.classList.toggle('dark', field('dark').checked);

  const options: RailOptions = { theme: value('theme'), hide: value('hide') as RailOptions['hide'] };
  railcraft(sheet, options);

  // Until a slider is moved, it shows what the theme uses.
  const theme = getComputedStyle(sheet.querySelector('rail-bars')!);
  for (const name of ['size', 'gap']) {
    if (!touched.has(name)) field(name).value = `${parseFloat(theme.getPropertyValue(`--_${name}`))}`;
    $(`o-${name}`).textContent = `${value(name)}px`;
  }
  $('o-color').textContent = touched.has('color') ? value('color') : 'From the theme';

  const given = [`theme: '${options.theme}'`, ...(options.hide === 'never' ? [] : [`hide: '${options.hide}'`])];
  const js = `railcraft('.panel', { ${given.join(', ')} });`;
  const rules = css.map(([name, set]) => `  ${name}: ${set};`).join('\n');
  showCode($('play-code'), css.length ? [js, `.panel {\n${rules}\n}`] : [js]);
}
form.addEventListener('input', ({ target }) => {
  touched.add((target as HTMLInputElement).name);
  play();
});
form.addEventListener('reset', () => {
  touched.clear();
  setTimeout(play);
});
play();

// Setup
const tabs = $('tabs');
const panel = $('setup-code');
tabs.innerHTML = Object.keys(setup)
  .map((name, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="setup-code">${name}</button>`)
  .join('');
const tabList = [...tabs.querySelectorAll('button')];
function open(index: number, focus = false) {
  tabList.forEach((tab, i) => {
    tab.setAttribute('aria-selected', `${i === index}`);
    tab.tabIndex = i === index ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', `tab-${index}`);
  if (focus) tabList[index].focus();
  showCode(panel, [setup[tabList[index].textContent!]]);
}
tabList.forEach((tab, i) => {
  tab.addEventListener('click', () => open(i));
  tab.addEventListener('keydown', ({ key }) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[key];
    if (move) open((i + move + tabList.length) % tabList.length, true);
  });
});
open(0);

// Weight
const weights: [string, number][] = [
  ['RailCraft', __SIZES__.core],
  ['SimpleBar', 7109],
  ['OverlayScrollbars', 15170],
  ['malihu with jQuery', 46082],
];
$('bars').innerHTML = weights
  .map(([name, bytes]) => `<li><span>${name}</span><div><i style="width:${(bytes / 46082) * 78}%"></i><b>${kb(bytes)}</b></div></li>`)
  .join('');
