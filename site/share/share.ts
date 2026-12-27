/** Draws one picture at a time: /share/?card=og-home. `npm run share` saves them all. */
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import { railcraft } from '../../src/index';
import '../../src/railcraft.css';
import { icons } from '../icons';
import { guides } from '../pages';
import { panels } from '../panels';
import { panorama, ridge } from '../panorama';
import train from '../train.svg?url';

import.meta.glob('../../src/themes/*.css', { eager: true });

declare const __SIZES__: Record<string, number>;
const core = `${(__SIZES__.core / 1000).toFixed(1)} KB`;

type Size = [width: number, height: number];

/** The landscape from the front page, in daylight. `x` and `top` pick the part, `scale` is how close it is. */
const scene = ([width, height]: Size, x: number, top: number, scale: number) =>
  `<div class="scene">${panorama().replace(
    /viewBox="[^"]*" width="\d+" height="\d+"/,
    `viewBox="${x} ${top} ${width / scale} ${height / scale}" width="${width}" height="${height}"`,
  )}</div>`;

const logo = `<div class="logo"><img src="/icon.svg" alt="" /><span>RailCraft</span></div>`;
const address = '<p class="address">railcraft.tanimmahbub.com</p>';
/** The white station sign from the front page. All words are on it, nothing floats in the sky. */
const sign = (title: string, more = '') => `<div class="sign">${logo}<h1>${title}</h1>${more}</div>`;
const rail = `<div class="rail"><img src="${train}" alt="" /></div>`;
/** The scrollbar at the edge of the page. It is the real one, only larger. */
const edge = `<div class="edge-bar" data-theme="railway" data-at="0.08"><i></i></div>`;

/** The cards from the front page. Each number says how far the card is scrolled. The bar is larger than its page. */
const cards = (list: [string, number][]) =>
  `<div class="shelf">${list
    .map(
      ([theme, at]) =>
        `<div class="card"><div class="view"><div class="panel ${theme}">${
          panels.find((panel) => panel.theme === theme)!.html
        }</div><div class="bar panel ${theme}" data-theme="${theme}" data-at="${at}"><i></i></div></div><b>${theme}</b></div>`,
    )
    .join('')}</div>`;
const hills = `<div class="hills">${ridge('#8fc4c4', '#2a7f78', 1)}</div>`;

/** Every theme, in an order that keeps light and dark apart. */
const every: [string, number][] = [
  ['railway', 0.12],
  ['glass', 0.55],
  ['neon', 0.8],
  ['bead', 0.3],
  ['zipper', 0.45],
  ['trail', 0.6],
  ['aurora', 0.38],
  ['steel', 0.2],
  ['ruler', 0.5],
  ['hairline', 0.7],
  ['dots', 0.35],
  ['inset', 0.62],
  ['retro', 0.1],
  ['line', 0.5],
];
/** The stations on the "every stop" picture. */
const stops: [keyof typeof icons, string][] = [
  ['HTML tag', 'HTML'],
  ['React', 'React'],
  ['Vue', 'Vue'],
  ['Angular', 'Angular'],
  ['Svelte', 'Svelte'],
  ['Solid', 'Solid'],
  ['WordPress', 'WordPress'],
];

const og: Size = [1200, 630];
const tall: Size = [1080, 1350];
const wide: Size = [1600, 900];

/** The balloon from the landscape, close up, without its basket. */
const balloon = `<svg viewBox="-54 -62 108 132" aria-hidden="true"><path fill="#d8352a" d="M0-62c34 0 54 24 54 50 0 30-30 48-42 66h-24c-12-18-42-36-42-66 0-26 20-50 54-50z"/><path fill="#ffcf4a" d="M0-62c12 0 19 24 19 50 0 30-9 48-13 66h-12c-4-18-13-36-13-66 0-26 7-50 19-50z"/><path stroke="#54361f" stroke-width="1.5" d="M-11 54l3 16M11 54l-3 16"/></svg>`;

const facts = `<p><b>14</b> themes, <b>${core}</b>, no dependencies</p>`;

/** Each post comes tall, for LinkedIn, Facebook and Instagram, and wide, for X. */
const post = (name: string, html: (size: Size) => string) => ({
  [`${name}-tall`]: { size: tall, html: html(tall) },
  [`${name}-wide`]: { size: wide, html: html(wide) },
});

const art: Record<string, { size: Size; html: string }> = {
  'og-home': {
    size: og,
    html: `${scene(og, 780, 60, 0.984)}${sign('Beautiful scrollbars<br>for any website', facts)}${rail}${edge}`,
  },
  ...Object.fromEntries(
    Object.entries(guides).map(([slug, name]) => [
      `og-${slug}`,
      {
        size: og,
        html: `${scene(og, 780, 60, 0.984)}<div class="stop"><span></span><i>${icons[name]}</i></div>${sign(
          `Custom scrollbars<br>for ${name}`,
          facts,
        )}${rail}${edge}`,
      },
    ]),
  ),
  ...post(
    'launch',
    (size) =>
      `${size === wide ? scene(size, 700, 98, 1.6) : scene(size, 1040, 0, 1.93)}${sign(
        'This train is<br>a scrollbar.',
        address,
      )}${rail}<div class="hint"><i>${icons.hand}</i>Drag it</div>`,
  ),
  ...post(
    'themes',
    (size) =>
      `${hills}${sign(size === wide ? 'Which<br>scrollbar<br>fits your<br>site?' : 'Which scrollbar<br>fits your site?', address)}${cards(
        [
          ['railway', 0.1],
          ['zipper', 0.4],
          ['neon', 0.7],
          ['bead', 0.3],
          ['glass', 0.35],
          ['aurora', 0.55],
        ],
      )}`,
  ),
  ...post(
    'light',
    (size) =>
      `${size === wide ? scene(size, 700, 98, 1.6) : scene(size, 1040, 0, 1.93)}${sign(
        core,
        `<p>That is all the JavaScript.</p>${address}`,
      )}<div class="lift"><div class="balloon-art">${balloon}</div><div class="load" data-theme="railway" data-at="0.4"><i></i></div></div>`,
  ),
  ...post(
    'route',
    (size) =>
      `${size === wide ? scene(size, 700, 98, 1.6) : scene(size, 1040, 0, 1.93)}${sign(
        size === wide ? 'One scrollbar. Every stop.' : 'One scrollbar.<br>Every stop.',
        `<div class="map"><div class="way" data-theme="railway" data-at="0.23"><i></i></div><ol>${stops
          .map(([icon, label]) => `<li><i>${icons[icon]}</i><b>${label}</b></li>`)
          .join('')}</ol></div>${address}`,
      )}${rail}`,
  ),
  themes: { size: [1600, 520], html: `${hills}${cards(every)}` },
};

const name = new URLSearchParams(location.search).get('card') ?? 'og-home';
const { size, html } = art[name];
const picture = document.createElement('main');
picture.className = `art ${name.replace('-', ' ')}`;
picture.style.cssText = `width:${size[0]}px;height:${size[1]}px`;
picture.innerHTML = html;
document.body.append(picture);
picture.querySelectorAll<HTMLElement>('[data-theme]').forEach((panel) => {
  railcraft(panel, { theme: panel.dataset.theme, arrows: !panel.matches('.wide .way') });
  const at = +panel.dataset.at!;
  panel.scrollTop = (panel.scrollHeight - panel.clientHeight) * at;
  panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) * at;
});
