import { createEffect, onCleanup } from 'solid-js';
import { railcraft, type RailOptions } from './index.js';

/**
 * `<div ref={rail({ theme: 'glass' })}>`.
 * Pass a function to change the options later: `ref={rail(() => ({ theme: theme() }))}`.
 */
export function rail(options: RailOptions | (() => RailOptions) = {}) {
  let el: HTMLElement | undefined;
  const read = typeof options === 'function' ? options : () => options;
  const apply = () => {
    const next = read();
    if (el) railcraft(el, next);
  };
  // Solid 1 runs the first function, Solid 2 wants two. The empty one keeps both happy.
  (createEffect as (track: () => void, effect: () => void) => void)(apply, () => {});
  onCleanup(() => el && railcraft(el).destroy());
  return (node: HTMLElement) => {
    el = node;
    apply();
  };
}
