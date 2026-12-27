import { type RailOptions, railcraft } from '../src/index';
import { $, all, calm, copyable, rail } from './common';
import { block } from './code';
import { icons } from './icons';
import { panorama } from './panorama';
import { setup } from './setup';

type Icon = keyof typeof icons;

/** The page has some forty scrollbars. They start one by one, so it answers to touch and clicks in between. */
const soon = (work: () => void) => setTimeout(work);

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

// Themes. The cards are in the HTML already.
const cards = $('cards');
const themes = all('button', cards).map((button) => button.dataset.theme!);
/** The text in each card, before it gets a scrollbar. */
const samples = Object.fromEntries(themes.map((theme) => [theme, cards.querySelector(`.panel.${theme}`)!.innerHTML]));
for (const theme of themes) {
  const card = cards.querySelector(`.is-${theme}`)!;
  const area = card.querySelector<HTMLElement>('.panel')!;
  soon(() => {
    rail(area, { theme, arrows: true });
    // Some themes only show what they do once they are on the way.
    if (['glass', 'zipper', 'aurora', 'trail', 'steel'].includes(theme)) {
      area.scrollTop = (area.scrollHeight - area.clientHeight) * 0.4;
    }
  });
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
function showCode(host: HTMLElement, blocks: string[]) {
  host.innerHTML = blocks.map((code) => block(code, icons.copy)).join('');
  copyable(host);
}

// Playground
const form = $<HTMLFormElement>('controls');
const sheet = $('sheet');
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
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
sheet.innerHTML = `<div>${['line', 'aurora', 'trail', 'bead'].map((theme) => `<section>${samples[theme]}</section>`).join('')}</div>`;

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
soon(play);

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
soon(() => rail(grow, { theme: 'dots' }));
$('more').addEventListener('click', () => {
  say();
  grow.scrollTo({ top: grow.scrollHeight, behavior: calm ? 'instant' : 'smooth' });
});
$('less').addEventListener('click', () => all('p', grow).at(-1)?.remove());

// Behaviour: dark mode
const mode = $('mode');
mode.innerHTML = samples.trail;
soon(() => rail(mode, { theme: 'inset' }));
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
      `<section><strong>${title}</strong><ul tabindex="0" aria-label="${title}">${items.map((item) => `<li>${item}</li>`).join('')}</ul></section>`,
  )
  .join('')}</div>`;
soon(() => rail($('board'), { theme: 'line' }));
all('ul', $('board')).forEach((list) => soon(() => rail(list, { theme: 'line' })));

// Setup
const tabs = $('tabs');
const panel = $('setup-code');
const names = Object.keys(setup);
tabs.innerHTML = names
  .map(
    (name, i) =>
      `<button type="button" role="tab" id="tab-${i}" aria-controls="setup-code"><i>${icons[name as Icon]}</i>${name}</button>`,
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
soon(() => {
  open(0);
  rail(tabs, { theme: 'hairline', hide: 'leave' });
});
