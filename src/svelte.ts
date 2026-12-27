import { railcraft, type RailOptions } from './index.js';

/** Svelte 5.29 and later: `<div {@attach rail({ theme: 'glass' })}>`. */
export const rail = (options?: RailOptions) => (el: HTMLElement) => {
  const { destroy } = railcraft(el, options);
  return destroy;
};

/** Any Svelte version: `<div use:railAction={{ theme: 'glass' }}>`. */
export const railAction = (el: HTMLElement, options?: RailOptions) => {
  const { update, destroy } = railcraft(el, options);
  return { update: (next: RailOptions = {}) => update(next), destroy };
};
