'use client';

import { createElement, forwardRef, useCallback, useEffect, useRef, type HTMLAttributes, type RefObject } from 'react';
import { railcraft, type RailOptions } from './index.js';

/** Gives the element behind `ref` a RailCraft scrollbar: `<div ref={ref}>`. */
export function useRailCraft<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { theme, hide, delay, cursor, arrows }: RailOptions = {},
): void {
  useEffect(() => {
    const el = ref.current;
    if (el) return () => railcraft(el).destroy();
  }, [ref]);
  useEffect(() => {
    if (ref.current) railcraft(ref.current, { theme, hide, delay, cursor, arrows });
  }, [ref, theme, hide, delay, cursor, arrows]);
}

export interface RailCraftProps extends RailOptions, Omit<HTMLAttributes<HTMLElement>, 'hidden'> {
  /** The HTML tag to render. Default: `'div'`. */
  as?: string;
  hidden?: boolean;
}

/** A scrolling box with a RailCraft scrollbar. Extra props go to the element. */
export const RailCraft = /* @__PURE__ */ forwardRef<HTMLElement, RailCraftProps>(function RailCraft(
  { as = 'div', theme, hide, delay, cursor, arrows, ...props },
  outer,
) {
  const ref = useRef<HTMLElement | null>(null);
  useRailCraft(ref, { theme, hide, delay, cursor, arrows });
  const setRef = useCallback(
    (node: HTMLElement | null) => {
      ref.current = node;
      if (typeof outer === 'function') return outer(node);
      if (outer) outer.current = node;
    },
    [outer],
  );
  return createElement(as, { 'data-railcraft': theme || 'line', ...props, ref: setRef });
});
