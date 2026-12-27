/** Themes that ship with RailCraft. Your own theme name works too. */
export type RailTheme =
  | 'line'
  | 'hairline'
  | 'inset'
  | 'bead'
  | 'dots'
  | 'steel'
  | 'glass'
  | 'aurora'
  | 'neon'
  | 'trail'
  | 'ruler'
  | 'railway'
  | 'zipper'
  | 'retro'
  | (string & {});

export interface RailOptions {
  /** Which theme to draw. Default: `'line'`, the one inside `railcraft.css`. */
  theme?: RailTheme;
  /**
   * When the scrollbar fades out. Default: `'never'`.
   * `'scroll'` shows it while scrolling, `'leave'` also shows it while the pointer is over the element.
   */
  hide?: 'never' | 'scroll' | 'leave';
  /** How long it stays after the last scroll, in milliseconds. Default: `900`. */
  delay?: number;
  /**
   * The mouse pointer over the scrollbar. Default: `'arrow'`, like the browser's own scrollbar.
   * `'hand'` is the pointing hand. `'grab'` is an open hand on the handle that closes while you drag.
   */
  cursor?: 'arrow' | 'hand' | 'grab';
  /**
   * Arrow buttons at both ends. Default: `false`. `true` draws the ones that belong to the theme,
   * a name picks the shape yourself. A click scrolls one step, holding it keeps scrolling.
   */
  arrows?: boolean | '' | 'chevron' | 'arrow' | 'bold' | 'triangle';
}

export interface Rail {
  /** The element that scrolls. */
  readonly el: HTMLElement;
  /** Replaces the options, if you pass any, and measures the content again. */
  update(options?: RailOptions): void;
  /** Removes the scrollbar and brings the browser's own one back. */
  destroy(): void;
}

const FLAG = 'data-railcraft';
const FIX = 'data-railcraft-fix';
const GRAB = 'data-railcraft-grab';

/** What an arrow does: pixels for a click, milliseconds until it counts as held, then pixels per millisecond. */
const STEP = 60;
const HOLD = 350;
const SPEED = 0.8;

/** The running scrollbars, with the element each one sits in. */
const rails = new WeakMap<Element, { rail: Rail; host: Element }>();

const add = (parent: Element, name: string) => parent.appendChild(document.createElement(name));

/**
 * Gives a scrolling element a RailCraft scrollbar. Pass `document.body` for the whole page.
 * Calling it again on the same element updates the scrollbar that is already there.
 */
export function railcraft(target: string | HTMLElement, options: RailOptions = {}): Rail {
  const found = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!found) throw new Error(`RailCraft: nothing on this page matches "${target}"`);

  const root = document.documentElement;
  const body = document.body;
  const page = found === root || found === body;
  // `el` scrolls, `box` carries our attributes, `host` holds the scrollbar. Only the page splits them.
  const el = page ? ((document.scrollingElement as HTMLElement) ?? root) : found;
  const box = page ? root : found;
  const host = page ? body : found;

  const known = rails.get(box);
  if (known?.host === host) {
    known.rail.update(options);
    return known.rail;
  }
  // A router put a new <body> in the page, and the old scrollbar went with the old one.
  known?.rail.destroy();

  const listeners = new AbortController();
  const { signal } = listeners;
  const css = getComputedStyle(box);
  const timelines = typeof ScrollTimeline === 'function';
  const bars = document.createElement('rail-bars');
  const view = add(bars, 'rail-view');
  bars.setAttribute('aria-hidden', 'true');
  bars.toggleAttribute('page', page);

  let delay = 900;
  let frame = 0;
  let timer: ReturnType<typeof setTimeout>;
  let rtl = false;

  const axis = (y: boolean) => {
    const size = y ? 'Height' : 'Width';
    const position = y ? 'scrollTop' : 'scrollLeft';
    const track = add(view, 'rail-track');
    const handle = add(track, 'rail-handle');
    const ends = ['start', 'end'].map((end) => {
      const arrow = document.createElement('rail-arrow');
      arrow.setAttribute('to', end);
      return arrow;
    });
    let animations: Animation[] = [];
    let travel = 0;
    let state = '';
    track.setAttribute('axis', y ? 'y' : 'x');

    const range = () => el[`scroll${size}`] - el[`client${size}`];
    const shift = (part: number) => `translate${y ? 'Y' : 'X'}(${travel * part * (rtl && !y ? -1 : 1)}px)`;

    /** Moves the handle by hand, in browsers without scroll timelines. */
    const place = () => {
      if (timelines || track.hidden) return;
      const part = Math.abs(el[position]) / range();
      handle.style.transform = shift(part);
      track.style.setProperty('--rail-progress', `${part}`);
    };

    const fit = (on: boolean) => {
      track.hidden = !on;
      if (!on) return;
      track.style.setProperty('--rail-ratio', `${el[`client${size}`] / el[`scroll${size}`]}`);
      travel = track[`client${size}`] - handle[`offset${size}`];
      const live = getComputedStyle(track).getPropertyValue('--rail-live');
      if (timelines && state !== (state = [travel, rtl, live].join())) {
        // The browser moves the handle from here on. No scroll listener is involved.
        const timing = {
          fill: 'both',
          timeline: new ScrollTimeline({ source: el, axis: y ? 'y' : 'x' }),
        } as const;
        animations.forEach((animation) => animation.cancel());
        animations = [handle.animate({ transform: [shift(0), shift(1)] }, timing)];
        if (+live) animations.push(track.animate({ '--rail-progress': [0, 1] }, timing));
      }
      place();
    };

    track.addEventListener(
      'pointerdown',
      (down) => {
        if (down.button) return;
        const edge = y ? 'top' : 'left';
        const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
        const drag = new AbortController();
        const moves = { signal: drag.signal };
        const release = (done: () => void) =>
          track.addEventListener(
            'lostpointercapture',
            () => {
              drag.abort();
              box.removeAttribute(GRAB);
              done();
            },
            moves,
          );
        track.setPointerCapture(down.pointerId);

        const end = ends.indexOf(down.target as HTMLElement);
        if (end >= 0) {
          const sign = (end ? 1 : -1) * (rtl && !y ? -1 : 1);
          const move = (by: number, behavior: ScrollBehavior) => el.scrollBy({ [edge]: sign * by, behavior });
          let last = down.timeStamp + HOLD;
          let turn = 0;
          const run = (now: number) => {
            if (!track.isConnected) return;
            if (now > last) {
              box.setAttribute(GRAB, '');
              move((now - last) * SPEED, 'instant');
              last = now;
            }
            turn = requestAnimationFrame(run);
          };
          ends[end].setAttribute('press', '');
          move(STEP, smooth);
          run(0);
          release(() => {
            cancelAnimationFrame(turn);
            ends[end].removeAttribute('press');
          });
          return;
        }

        const point = (event: PointerEvent) => (y ? event.clientY : event.clientX);
        const length = y ? 'height' : 'width';
        const from = handle.getBoundingClientRect();
        // Grab the handle where it was pressed. A press on the track centres the handle there.
        const grip = down.target === handle ? point(down) - from[edge] : from[length] / 2;
        const go = (event: PointerEvent, behavior: ScrollBehavior) => {
          const area = track.getBoundingClientRect();
          const part = (point(event) - grip - area[edge]) / Math.max(1, area[length] - from[length]);
          const at = Math.min(1, Math.max(0, part));
          el.scrollTo({ [y ? 'top' : 'left']: (rtl && !y ? at - 1 : at) * range(), behavior });
        };

        track.setAttribute('drag', '');
        box.setAttribute(GRAB, '');
        if (down.target !== handle) go(down, smooth);
        track.addEventListener('pointermove', (event) => go(event, 'instant'), moves);
        release(() => track.removeAttribute('drag'));
      },
      { signal },
    );

    return { track, handle, ends, fit, place };
  };

  const axes = [axis(true), axis(false)];

  const measure = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (bars.parentNode !== host) host.append(bars);
    // The bars stretch over the whole scroll area, so fold them away before measuring it.
    if (!page) bars.style.cssText = 'width:0;height:0;overflow:hidden';
    const { clientWidth, clientHeight, scrollWidth, scrollHeight } = el;
    const [y, x] = (['overflowY', 'overflowX'] as const).map((side, i) => {
      const scrolls = page
        ? ![root, body].some((node) => /hidden|clip/.test(getComputedStyle(node)[side]))
        : /auto|scroll/.test(css[side]);
      return scrolls && (i ? scrollWidth - clientWidth : scrollHeight - clientHeight) > 1;
    });
    rtl = css.direction === 'rtl';
    if (!page) {
      bars.style.cssText =
        (x ? `width:${scrollWidth - 1}px;--_w:${clientWidth}px;` : '') +
        (y ? `height:${scrollHeight - 1}px;--_h:${clientHeight}px;` : '') +
        `--_pt:-${css.paddingTop};--_ps:-${css.paddingInlineStart}`;
    }
    bars.toggleAttribute('rtl', rtl);
    bars.toggleAttribute('both', x && y);
    axes[0].fit(y);
    axes[1].fit(x);
  };

  const later = () => {
    frame ||= requestAnimationFrame(measure);
  };

  /** A scroll area needs `position` and `overflow`. Fill in only what your CSS leaves at the default. */
  const settle = () => {
    if (!page) {
      box.removeAttribute(FIX);
      const fix = (css.position === 'static' ? 'position ' : '') + (css.overflow === 'visible' ? 'overflow' : '');
      if (fix) box.setAttribute(FIX, fix);
    }
    measure();
  };

  const sizes = new ResizeObserver((entries) => (entries.some((entry) => entry.target === el) ? settle() : measure()));
  const content = new MutationObserver((records) => {
    for (const { target: parent, addedNodes, removedNodes } of records) {
      if (parent !== host) continue;
      removedNodes.forEach((node) => node instanceof Element && sizes.unobserve(node));
      addedNodes.forEach((node) => node instanceof Element && node !== bars && sizes.observe(node));
    }
    later();
  });
  const looks = new MutationObserver(settle);

  const show = () => {
    bars.setAttribute('on', '');
    clearTimeout(timer);
    timer = setTimeout(() => bars.removeAttribute('on'), delay);
  };

  const rail: Rail = {
    el,
    update(next) {
      if (signal.aborted) return;
      if (next) {
        const theme = next.theme || 'line';
        delay = next.delay ?? 900;
        box.setAttribute(FLAG, theme);
        bars.setAttribute('theme', theme);
        bars.setAttribute('hide', next.hide || 'never');
        bars.setAttribute('cursor', next.cursor || 'arrow');
        // HTML attributes bring text, so "true" and "false" count too.
        const arrows = `${next.arrows ?? false}`.replace('true', '');
        const none = arrows === 'false';
        if (none) bars.removeAttribute('arrows');
        else bars.setAttribute('arrows', arrows);
        axes.forEach(({ track, ends }) => ends.forEach((arrow) => (none ? arrow.remove() : track.append(arrow))));
      }
      settle();
    },
    destroy() {
      listeners.abort();
      sizes.disconnect();
      content.disconnect();
      looks.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      bars.remove();
      [FLAG, FIX, GRAB].forEach((name) => box.removeAttribute(name));
      rails.delete(box);
    },
  };

  rails.set(box, { rail, host });
  rail.update(options);

  new Set([el, host, ...host.children]).forEach((node) => node !== bars && sizes.observe(node));
  axes.forEach(({ track, handle }) => {
    sizes.observe(track);
    sizes.observe(handle);
  });
  content.observe(host, { childList: true, subtree: true, characterData: true });
  new Set([box, host]).forEach((node) =>
    looks.observe(node, { attributes: true, attributeFilter: ['class', 'style', 'dir'] }),
  );

  (page ? document : el).addEventListener(
    'scroll',
    () => {
      show();
      axes.forEach(({ place }) => place());
    },
    { passive: true, signal },
  );
  // Like the browser's own scrollbar, ours never takes focus, selects text or counts as a click.
  bars.addEventListener('mousedown', (event) => event.preventDefault(), { signal });
  bars.addEventListener('click', (event) => event.stopPropagation(), { signal });

  return rail;
}
