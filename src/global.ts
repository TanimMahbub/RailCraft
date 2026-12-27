// The script-tag build. It adds `railcraft()` and `<rail-craft>` to the page,
// and starts every element that has a data-railcraft="theme" attribute.
import './element.js';
import { railcraft, type RailOptions } from './index.js';

const start = () =>
  document.querySelectorAll<HTMLElement>('[data-railcraft]').forEach((el) => {
    const { railcraft: theme, railHide, railDelay, railCursor, railArrows } = el.dataset;
    railcraft(el, {
      theme,
      hide: railHide as RailOptions['hide'],
      delay: railDelay ? +railDelay : undefined,
      cursor: railCursor as RailOptions['cursor'],
      arrows: railArrows as RailOptions['arrows'],
    });
  });

Object.assign(window, { railcraft });

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
