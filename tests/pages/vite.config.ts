import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = `${root}dist/`;

// The framework pages load `railcraft` from dist/, so they test what people install.
export default defineConfig({
  root,
  plugins: [svelte({ configFile: false }), solid({ include: /\.solid\.tsx$/ })],
  define: {
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  resolve: {
    alias: [
      { find: /^railcraft\/(.+\.css)$/, replacement: `${dist}$1` },
      { find: /^railcraft\/(\w+)$/, replacement: `${dist}$1.js` },
      { find: /^railcraft$/, replacement: `${dist}index.js` },
      { find: /^vue$/, replacement: 'vue/dist/vue.esm-bundler.js' },
    ],
  },
  optimizeDeps: {
    entries: ['tests/pages/**/*.html'],
    include: ['@angular/common', '@angular/compiler', '@angular/core', '@angular/platform-browser', 'react-dom/client'],
  },
});
