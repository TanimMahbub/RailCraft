/** Draws one picture at a time: /share/?card=og-home. `npm run share` saves them all. */
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/spline-sans-mono/latin-400.css';
import { railcraft } from '../../src/index';
import '../../src/railcraft.css';
import { icons } from '../icons';
import { guides } from '../pages';
import { panorama } from '../panorama';
import train from '../train.svg?url';

import.meta.glob('../../src/themes/*.css', { eager: true });

declare const __SIZES__: Record<string, number>;
const core = `${(__SIZES__.core / 1000).toFixed(1)} KB`;

const scene = (x: number, width: number, turned = false) =>
  `<div class="scene ${turned ? 'turned' : ''}">${panorama().replace(
    /viewBox="[^"]*" width="\d+" height="\d+"/,
    `viewBox="${x} 0 ${width} 700" preserveAspectRatio="xMidYMax slice"`,
  )}</div>`;
const logo = `<div class="logo"><img src="/icon.svg" alt="" />RailCraft</div>`;
const signs = (...facts: string[]) =>
  `<div class="signs">${facts.map((fact) => `<span>${fact}</span>`).join('')}</div>`;
const track = `<div class="track"><img src="${train}" alt="" /></div>`;
/** Theme names, each with how far it is scrolled, from 0 to 1. */
const bars = (list: [string, number][], names = false) =>
  `<div class="bars">${list
    .map(
      ([theme, at]) =>
        `<div class="slot"><div class="bar"><div class="panel ${theme}" data-theme="${theme}" data-at="${at}"><i></i></div></div>${names ? `<b>${theme}</b>` : ''}</div>`,
    )
    .join('')}</div>`;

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
const url = '<p class="url">railcraft.tanimmahbub.com</p>';

/** The picture that shows up next to a link. One for the front page and one for each guide. */
const preview = (title: string, facts: string[]) => ({
  size: [1200, 630] as [number, number],
  html: `${scene(2560, 1333, true)}${logo}<h1>${title}</h1>${signs(...facts)}${bars([
    ['railway', 0.1],
    ['zipper', 0.45],
    ['neon', 0.8],
    ['bead', 0.3],
    ['glass', 0.62],
    ['aurora', 0.4],
  ])}${track}`,
});

/** Each post comes tall, for LinkedIn, Facebook and Instagram, and wide, for X. */
const post = (name: string, html: (wide: boolean) => string) => ({
  [`${name}-tall`]: { size: [1080, 1350] as [number, number], html: html(false) },
  [`${name}-wide`]: { size: [1600, 900] as [number, number], html: html(true) },
});

const cards: Record<string, { size: [number, number]; html: string }> = {
  ...post(
    'launch',
    (wide) => `${wide ? scene(2560, 1244, true) : scene(2560, 560, true)}${logo}<h1>This train is a scrollbar.</h1>
      <p>Drag it and the landscape moves. RailCraft has 14 themes for your own website.</p>${track}${url}`,
  ),
  ...post('themes', () => `${logo}<h1>Which one fits your site?</h1>${bars(every, true)}${url}`),
  ...post(
    'light',
    (wide) => `${wide ? scene(2985, 1244) : scene(3380, 560)}${logo}<h1><b>${core}</b> of JavaScript</h1>
      <p>14 scrollbar themes. No dependencies.</p>${track}${url}`,
  ),
  ...post(
    'route',
    (wide) =>
      `${logo}<h1>One scrollbar. Every stop.</h1><ol>${stops
        .map(([icon, label]) => `<li><i>${icons[icon]}</i><b>${label}</b></li>`)
        .join('')}</ol>${wide ? '' : bars([['railway', 0.3]])}${url}`,
  ),
  themes: { size: [1600, 520], html: bars(every) },
  'og-home': preview('Beautiful scrollbars for any website', ['14 themes', core, 'No dependencies']),
  ...Object.fromEntries(
    Object.entries(guides).map(([slug, name]) => [
      `og-${slug}`,
      preview(`Custom scrollbars for ${name}`, [`<i>${icons[name]}</i>${name}`, '14 themes', core]),
    ]),
  ),
};

const name = new URLSearchParams(location.search).get('card') ?? 'og-home';
const { size, html } = cards[name];
const art = document.createElement('main');
art.className = `art ${name.replace('-', ' ')}`;
art.style.cssText = `width:${size[0]}px;height:${size[1]}px;--u:${Math.min(...size) / 100}px`;
art.innerHTML = html;
document.body.append(art);
art.querySelectorAll<HTMLElement>('[data-theme]').forEach((panel) => {
  railcraft(panel, { theme: panel.dataset.theme, arrows: true });
  panel.scrollTop = (panel.scrollHeight - panel.clientHeight) * +panel.dataset.at!;
});
