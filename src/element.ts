import { railcraft, type RailOptions } from './index.js';

const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

/** `<rail-craft theme="glass" hide="leave">…</rail-craft>`, a scrolling box for any page or framework. */
export class RailCraftElement extends Base {
  static observedAttributes = ['theme', 'hide', 'delay', 'cursor', 'arrows'];

  connectedCallback() {
    railcraft(this, this.#options());
  }

  attributeChangedCallback() {
    if (this.isConnected) railcraft(this, this.#options());
  }

  disconnectedCallback() {
    railcraft(this).destroy();
  }

  #options(): RailOptions {
    const read = (name: string) => this.getAttribute(name) ?? undefined;
    const delay = read('delay');
    return {
      theme: read('theme'),
      hide: read('hide') as RailOptions['hide'],
      delay: delay ? +delay : undefined,
      cursor: read('cursor') as RailOptions['cursor'],
      arrows: read('arrows') as RailOptions['arrows'],
    };
  }
}

if (globalThis.customElements && !customElements.get('rail-craft')) {
  customElements.define('rail-craft', RailCraftElement);
}

declare global {
  interface HTMLElementTagNameMap {
    'rail-craft': RailCraftElement;
  }
}
