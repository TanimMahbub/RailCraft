import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watchEffect,
  type ObjectDirective,
  type PropType,
} from 'vue';
import { railcraft, type RailOptions } from './index.js';

/** A scrolling box with a RailCraft scrollbar: `<RailCraft theme="glass">…</RailCraft>`. */
export const RailCraft = /* @__PURE__ */ defineComponent({
  name: 'RailCraft',
  props: {
    /** The HTML tag to render. */
    as: { type: String, default: 'div' },
    theme: String,
    hide: String as PropType<RailOptions['hide']>,
    delay: Number,
    cursor: String as PropType<RailOptions['cursor']>,
    arrows: [Boolean, String] as PropType<RailOptions['arrows']>,
  },
  setup(props, { slots, expose }) {
    const el = ref<HTMLElement>();
    expose({ el });
    onMounted(() =>
      watchEffect(() => {
        const { theme, hide, delay, cursor, arrows } = props;
        railcraft(el.value!, { theme, hide, delay, cursor, arrows });
      }),
    );
    onBeforeUnmount(() => railcraft(el.value!).destroy());
    return () => h(props.as, { ref: el, 'data-railcraft': props.theme || 'line' }, slots.default?.());
  },
});

/** The same as a directive: `<div v-rail="{ theme: 'glass' }">`. */
export const vRail: ObjectDirective<HTMLElement, RailOptions | undefined> = {
  mounted: (el, { value }) => void railcraft(el, value),
  updated: (el, { value }) => void railcraft(el, value),
  beforeUnmount: (el) => railcraft(el).destroy(),
  getSSRProps: ({ value }) => ({ 'data-railcraft': value?.theme || 'line' }),
};
