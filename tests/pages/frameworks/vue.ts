import { createApp, ref } from 'vue';
import { RailCraft, vRail } from 'railcraft/vue';

createApp({
  components: { RailCraft },
  directives: { rail: vRail },
  setup: () => ({ theme: ref('line'), on: ref(true) }),
  template: `
    <button id="theme" @click="theme = 'glass'">theme</button>
    <button id="remove" @click="on = false">remove</button>
    <RailCraft v-if="on" id="area" :theme="theme" hide="leave" cursor="grab" arrows style="height: 200px; overflow: auto">
      <div style="height: 900px">content</div>
    </RailCraft>
    <div v-if="on" id="second" v-rail="{ theme }" style="height: 200px; overflow: auto">
      <div style="height: 900px">content</div>
    </div>`,
}).mount('#app');
