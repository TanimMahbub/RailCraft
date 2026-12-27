import { Directive, ElementRef, Input, inject, type OnChanges, type OnDestroy } from '@angular/core';
import { railcraft, type RailOptions } from './index.js';

/** `<div railCraft="glass" railHide="leave">`. */
@Directive({
  selector: '[railCraft]',
  standalone: true,
  // Also rendered on the server, so the native scrollbar never flashes first.
  host: { '[attr.data-railcraft]': 'railCraft || "line"' },
})
export class RailCraft implements OnChanges, OnDestroy {
  /** The theme. */
  @Input() railCraft?: string;
  @Input() railHide?: RailOptions['hide'];
  @Input() railDelay?: number;
  @Input() railCursor?: RailOptions['cursor'];
  @Input() railArrows?: RailOptions['arrows'];

  readonly #el: HTMLElement = inject(ElementRef).nativeElement;
  #live = false;

  ngOnChanges() {
    // Angular also runs this on the server, where there is nothing to scroll.
    if (typeof ResizeObserver === 'undefined') return;
    this.#live = true;
    railcraft(this.#el, {
      theme: this.railCraft,
      hide: this.railHide,
      delay: this.railDelay,
      cursor: this.railCursor,
      arrows: this.railArrows,
    });
  }

  ngOnDestroy() {
    if (this.#live) railcraft(this.#el).destroy();
  }
}
