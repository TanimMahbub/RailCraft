/** What every page does: fonts, the scrollbar of the page, the drawings, the copy buttons and the way back up. */
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import '@fontsource/spline-sans-mono/latin-400.css';
import { railcraft, type RailOptions } from '../src/index';
import '../src/railcraft.css';
import { icons } from './icons';
import { ridge, town } from './panorama';

import.meta.glob('../src/themes/*.css', { eager: true });

export const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const all = <T extends HTMLElement>(selector: string, from: ParentNode = document) => [
  ...from.querySelectorAll<T>(selector),
];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Every scrollbar on this site can be grabbed. */
export const rail = (el: HTMLElement, options?: RailOptions) => railcraft(el, { cursor: 'grab', ...options });

// On a phone the train would cover the text.
rail(document.body, { theme: matchMedia('(width < 700px)').matches ? 'line' : 'railway', arrows: true });

// The drawings
all('[data-ridge]').forEach((el) => {
  const [far, near, phase] = el.dataset.ridge!.split(' ');
  el.innerHTML = ridge(far, near, +phase);
});
$('town').innerHTML = town('#04151c');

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

// The way back up shows once the first section is out of sight.
new IntersectionObserver(([{ isIntersecting }]) => $('to-top').classList.toggle('on', !isIntersecting)).observe(
  document.querySelector('main > section')!,
);

/** Gives the code samples inside `host` their scrollbar. */
export const copyable = (host: ParentNode) =>
  all('.block pre', host).forEach((pre) => rail(pre, { theme: 'hairline' }));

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
  const say = (name: 'check' | 'copy', text: string) =>
    (button.innerHTML = fixed ? `<code>${text}</code><i>${icons[name]}</i>` : `<i>${icons[name]}</i>${text}`);
  button.style.minWidth = `${button.offsetWidth}px`;
  const copied = await copy(button.dataset.copy || button.parentElement!.querySelector('pre code')!.textContent!);
  say(copied ? 'check' : 'copy', copied ? 'Copied' : 'Copy failed');
  button.classList.toggle('done', copied);
  setTimeout(() => {
    button.innerHTML = before;
    button.classList.remove('done');
    button.style.minWidth = '';
  }, 1600);
});
