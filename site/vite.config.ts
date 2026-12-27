import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;

/** Gzipped sizes of the real build, so the numbers on the page are never typed by hand. */
function sizes(): Record<string, number> {
  // A fresh clone has no dist/ yet, and without it the page has no numbers to show.
  // angular.js is written last, so a build that stopped halfway is done again.
  if (!existsSync(`${dist}angular.js`)) {
    execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: root, stdio: 'inherit' });
  }
  const size = (file: string) => gzipSync(readFileSync(dist + file), { level: 9 }).length;
  return {
    core: size('index.js'),
    css: size('railcraft.css'),
    ...Object.fromEntries(
      readdirSync(`${dist}themes`).map((file) => [file.replace('.css', ''), size(`themes/${file}`)]),
    ),
  };
}

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  base: './',
  define: { __SIZES__: JSON.stringify(sizes()) },
  build: { outDir: '../site-dist', emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
