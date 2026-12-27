import {
  siAngular,
  siGithub,
  siHtml5,
  siJavascript,
  siReact,
  siSolid,
  siSvelte,
  siVuedotjs,
  siWordpress,
} from 'simple-icons';

const logo = ({ path }: { path: string }) =>
  `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
const line = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

export const icons = {
  copy: line('M9 9h11v11H9zM5 15H4V4h11v1'),
  check: line('M5 12.5l4.5 4.5L19 7.5'),
  down: line('M12 5v14M6 13l6 6 6-6'),
  up: line('M12 19V5M6 11l6-6 6 6'),
  reset: line('M4 5v5h5M4.6 10a8 8 0 1 1-.5 4'),
  plus: line('M12 5v14M5 12h14'),
  minus: line('M5 12h14'),
  moon: line('M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'),
  hand: line(
    'M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V12m0-2a1.5 1.5 0 0 1 3 0v4.5a6.5 6.5 0 0 1-12 3.5l-3.2-5a1.6 1.6 0 0 1 2.7-1.7L8 13',
  ),
  chevron: line('M6 15l6-6 6 6'),
  bold: logo({ path: 'M12 3.5l8.5 9H15.5V20.5h-7V12.5H3.5z' }),
  triangle: logo({ path: 'M12 6l8.5 11.5h-17z' }),
  arrow: line('M6 3.5l12.5 9.2-6 .9-3.4 5.4z'),
  point: line(
    'M9 13.5V4.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v1.5m0-.5a1.5 1.5 0 0 1 3 0V13m0-.5a1.5 1.5 0 0 1 3 0V15a6.5 6.5 0 0 1-12.2 3L5.3 14.2a1.6 1.6 0 0 1 2.6-1.8L9 13.5',
  ),
  bolt: line('M13 3L5 13.5h6L10.5 21 19 10.5h-6z'),
  eye: line(
    'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5',
  ),
  github: logo(siGithub),
  JavaScript: logo(siJavascript),
  'HTML tag': logo(siHtml5),
  'Script tag': line('M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14'),
  React: logo(siReact),
  Vue: logo(siVuedotjs),
  Angular: logo(siAngular),
  Svelte: logo(siSvelte),
  Solid: logo(siSolid),
  WordPress: logo(siWordpress),
};
