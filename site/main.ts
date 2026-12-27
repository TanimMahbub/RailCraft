import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/spline-sans-mono/latin-400.css';
import { railcraft, type RailOptions } from '../src/index';
import '../src/railcraft.css';
import { icons } from './icons';
import { panels } from './panels';
import { panorama, ridge, town } from './panorama';
import { setup } from './setup';

import.meta.glob('../src/themes/*.css', { eager: true });

declare const __SIZES__: Record<string, number>;

type Icon = keyof typeof icons;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const all = <T extends HTMLElement>(selector: string, from: ParentNode = document) => [
  ...from.querySelectorAll<T>(selector),
];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Every scrollbar on this page can be grabbed. */
const rail = (el: HTMLElement, options?: RailOptions) => railcraft(el, { cursor: 'grab', ...options });
const icon = (name: Icon) => `<i>${icons[name]}</i>`;

// Icons, numbers and drawings that belong to the text in index.html
all('[data-icon]').forEach((el) => (el.innerHTML = icons[el.dataset.icon as Icon]));
all('[data-size]').forEach((el) => (el.textContent = `${(__SIZES__[el.dataset.size!] / 1000).toFixed(1)} KB`));
all('[data-count]').forEach((el) => (el.textContent = `${panels.length}`));
all('[data-ridge]').forEach((el) => {
  const [far, near, phase] = el.dataset.ridge!.split(' ');
  el.innerHTML = ridge(far, near, +phase);
});
$('town').innerHTML = town('#04151c');

// The page's own scrollbar
rail(document.body, { arrows: true });

// The landscape
const land = $('panorama');
land.innerHTML = panorama();
rail(land, { theme: 'express' });
land.addEventListener('pointerdown', () => $('hint').classList.add('done'), { once: true });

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

// The link of the section on screen
const links = all<HTMLAnchorElement>('nav a');
const sections = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) document.body.toggleAttribute('data-dark', !target.matches('.hero, .sky'));
      links.find((link) => link.hash === `#${target.id}`)?.toggleAttribute('data-here', isIntersecting);
    }),
  { rootMargin: '-45% 0px -55% 0px' },
);
all('main > section').forEach((section) => sections.observe(section));

// The way back up shows once the landscape is out of sight.
new IntersectionObserver(([{ isIntersecting }]) => $('to-top').classList.toggle('on', !isIntersecting)).observe(
  $('start'),
);

// Themes
const cards = $('cards');
for (const { theme, note, html } of panels) {
  const card = document.createElement('article');
  const size = theme === 'line' ? 'Built in' : `${__SIZES__[theme]} bytes`;
  card.className = `card is-${theme}`;
  card.innerHTML = `<div class="panel ${theme}" role="group" tabindex="0" aria-label="${theme} theme sample">${html}</div>
    <div class="plate"><h3>${theme}</h3><p>${note}. <small>${size}</small></p>
    <button class="btn small lamp" type="button" data-theme="${theme}"></button></div>`;
  cards.append(card);
  const area = card.querySelector<HTMLElement>('.panel')!;
  rail(area, { theme, arrows: true });
  // Some themes only show what they do once they are on the way.
  if (['glass', 'zipper', 'aurora', 'trail', 'steel'].includes(theme)) {
    area.scrollTop = (area.scrollHeight - area.clientHeight) * 0.4;
  }
  card.querySelector('button')!.addEventListener('click', () => use(theme));
}

function use(theme: string) {
  rail(document.body, { theme, arrows: true });
  all('button', cards).forEach((button) => {
    const on = button.dataset.theme === theme;
    button.setAttribute('aria-pressed', `${on}`);
    button.textContent = on ? 'In use' : 'Try it';
    button.setAttribute('aria-label', `${button.textContent}: ${button.dataset.theme}`);
  });
}
// On a phone the train would cover the text.
use(matchMedia('(width < 700px)').matches ? 'line' : 'railway');

// Code
const escape = (text: string) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** Colours comments, strings, keywords and tag names. Enough for the short samples on this page. */
const paint = (code: string) =>
  code.replace(
    /(\/\/.*|<!--.*?-->)|('[^']*'|"[^"]*")|\b(import|from|const|export|class|await)\b|(<\/?[\w-]+|--rail-[\w-]+)|([^'"/<\-\w]+|[\s\S])/g,
    (part, comment, text, word, name) => {
      const kind = comment ? 'c' : text ? 's' : word ? 'k' : name ? 'n' : '';
      return kind ? `<span class="${kind}">${escape(part)}</span>` : escape(part);
    },
  );

function showCode(host: HTMLElement, blocks: string[]) {
  host.innerHTML = blocks
    .map(
      (code) =>
        `<div class="block"><button class="btn dark small" type="button">${icon('copy')}Copy</button><pre tabindex="0">${paint(code)}</pre></div>`,
    )
    .join('');
  all('.block', host).forEach((block, i) => {
    block.querySelector('button')!.dataset.copy = blocks[i];
    rail(block.querySelector('pre')!, { theme: 'hairline' });
  });
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Some embedded pages only allow the older way.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    return done;
  }
}

document.addEventListener('click', async ({ target }) => {
  const button = (target as HTMLElement).closest<HTMLElement>('[data-copy]');
  if (!button || button.style.minWidth) return;
  const before = button.innerHTML;
  const fixed = button.querySelector('code');
  const say = (name: Icon, text: string) =>
    (button.innerHTML = fixed ? `<code>${text}</code>${icon(name)}` : `${icon(name)}${text}`);
  button.style.minWidth = `${button.offsetWidth}px`;
  const copied = await copy(button.dataset.copy!);
  say(copied ? 'check' : 'copy', copied ? 'Copied' : 'Copy failed');
  button.classList.toggle('done', copied);
  setTimeout(() => {
    button.innerHTML = before;
    button.classList.remove('done');
    button.style.minWidth = '';
  }, 1600);
});

// Playground
const form = $<HTMLFormElement>('controls');
const sheet = $('sheet');
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const themes = panels.map(({ theme }) => theme);
const colors = ['#d8352a', '#f2a51a', '#1f9d63', '#1683c9', '#7a4fd0', '#10222b'];

// Each tile holds a still copy of the real scrollbar.
$('tiles').innerHTML = themes
  .map(
    (
      theme,
      i,
    ) => `<label title="${theme}"><input type="radio" name="theme" value="${theme}" aria-label="${theme}" ${i ? '' : 'checked'} />
      <span class="tile ${theme}"><rail-bars theme="${theme}"><rail-view><rail-track axis="y"><rail-handle></rail-handle></rail-track></rail-view></rail-bars></span></label>`,
  )
  .join('');
$('swatches').innerHTML =
  `<label title="From the theme"><input type="radio" name="color" value="" aria-label="From the theme" checked /><span class="auto"></span></label>${colors
    .map(
      (color) =>
        `<label title="${color}"><input type="radio" name="color" value="${color}" aria-label="${color}" /><span style="background:${color}"></span></label>`,
    )
    .join('')}`;
sheet.innerHTML = `<div>${panels
  .filter(({ theme }) => ['line', 'trail', 'aurora', 'bead'].includes(theme))
  .map(({ html }) => `<section>${html}</section>`)
  .join('')}</div>`;

/** Sliders the person moved. The others stay with the theme. */
const touched = new Set<string>();

function play() {
  const value = (name: string) => field(name).value;
  const css: [string, string][] = [];
  if (touched.has('size')) {
    css.push(['--rail-size', `${value('size')}px`], ['--rail-size-hover', `${+value('size') + 4}px`]);
  }
  if (touched.has('gap')) css.push(['--rail-gap', `${value('gap')}px`]);
  if (value('color')) css.push(['--rail-color', value('color')], ['--rail-color-hover', value('color')]);

  sheet.style.cssText = css.map(([name, set]) => `${name}:${set}`).join(';');
  sheet.dir = field('rtl').checked ? 'rtl' : 'ltr';
  sheet.classList.toggle('wide', field('wide').checked);
  $('stage').classList.toggle('dark', field('dark').checked);

  const options: RailOptions = {
    theme: value('theme'),
    hide: value('hide') as RailOptions['hide'],
    cursor: value('cursor') as RailOptions['cursor'],
    arrows: ({ true: true, false: false }[value('arrows')] ?? value('arrows')) as RailOptions['arrows'],
  };
  railcraft(sheet, options);

  // Until a slider is moved, it shows what the theme uses.
  const theme = getComputedStyle(sheet.querySelector('rail-bars')!);
  for (const name of ['size', 'gap']) {
    const input = field(name);
    if (!touched.has(name)) input.value = `${parseFloat(theme.getPropertyValue(`--_${name}`))}`;
    input.style.setProperty('--at', `${(+input.value - +input.min) / (+input.max - +input.min)}`);
    $(`o-${name}`).textContent = `${input.value}px`;
  }
  $('o-theme').textContent = options.theme!;
  $('o-color').textContent = value('color') || 'from the theme';

  const given = [`theme: '${options.theme}'`];
  if (options.hide !== 'never') given.push(`hide: '${options.hide}'`);
  if (options.cursor !== 'arrow') given.push(`cursor: '${options.cursor}'`);
  if (options.arrows) given.push(options.arrows === true ? 'arrows: true' : `arrows: '${options.arrows}'`);
  const js = `railcraft('.panel', {\n  ${given.join(',\n  ')},\n});`;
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

// Behaviour: a list that grows
const messages = [
  'The 9:15 is on time.',
  'Platform change: now platform 4.',
  'Doors open in two minutes.',
  'Quiet coach is at the front.',
  'Coffee cart is on its way.',
  'Next stop, Old Mill.',
  'Tickets, please.',
  'We are five minutes early.',
  'Mind the step at Fernhill.',
  'Lost a blue umbrella? Ask the guard.',
];
const grow = $('grow');
const say = () => {
  const p = document.createElement('p');
  p.textContent = messages[grow.querySelectorAll('p').length % messages.length];
  grow.append(p);
};
for (let i = 0; i < 6; i++) say();
rail(grow, { theme: 'dots' });
$('more').addEventListener('click', () => {
  say();
  grow.scrollTo({ top: grow.scrollHeight, behavior: calm ? 'instant' : 'smooth' });
});
$('less').addEventListener('click', () => all('p', grow).at(-1)?.remove());

// Behaviour: dark mode
const mode = $('mode');
mode.innerHTML = panels.find(({ theme }) => theme === 'trail')!.html;
rail(mode, { theme: 'inset' });
$('night').addEventListener('click', ({ currentTarget }) => {
  const on = mode.classList.toggle('dark');
  (currentTarget as HTMLElement).setAttribute('aria-pressed', `${on}`);
});

// Behaviour: boxes inside a box
const board: [string, string[]][] = [
  [
    'Waiting',
    [
      'Repaint the signal box',
      'Order new benches',
      'Plan the summer timetable',
      'Fix the station clock',
      'Count the lost umbrellas',
      'Test the snow plough',
    ],
  ],
  [
    'On track',
    ['Replace platform lamps', 'Print the night map', 'Train the new guard', 'Clean the glass roof', 'Oil the points'],
  ],
  [
    'Arrived',
    [
      'Open the café at six',
      'Number every coach',
      'Plant the flower beds',
      'Mend the footbridge',
      'Polish the bell',
      'Thank the volunteers',
    ],
  ],
];
$('board').innerHTML = `<div>${board
  .map(
    ([title, items]) =>
      `<section><h4>${title}</h4><ul tabindex="0" aria-label="${title}">${items.map((item) => `<li>${item}</li>`).join('')}</ul></section>`,
  )
  .join('')}</div>`;
rail($('board'), { theme: 'line' });
all('ul', $('board')).forEach((list) => rail(list, { theme: 'line' }));

// Setup
const tabs = $('tabs');
const panel = $('setup-code');
const names = Object.keys(setup);
tabs.innerHTML = names
  .map(
    (name, i) =>
      `<button type="button" role="tab" id="tab-${i}" aria-controls="setup-code">${icon(name as Icon)}${name}</button>`,
  )
  .join('');
const tabList = all('button', tabs);
function open(index: number, focus = false) {
  tabList.forEach((tab, i) => {
    tab.setAttribute('aria-selected', `${i === index}`);
    tab.tabIndex = i === index ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', `tab-${index}`);
  if (focus) tabList[index].focus();
  showCode(panel, [setup[names[index]]]);
}
tabList.forEach((tab, i) => {
  tab.addEventListener('click', () => open(i));
  tab.addEventListener('keydown', ({ key }) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[key];
    if (move) open((i + move + tabList.length) % tabList.length, true);
  });
});
open(0);
rail(tabs, { theme: 'hairline', hide: 'leave' });
