import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { defineConfig } from 'vite';
import { finishPages, pages } from './pages.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;

/** Gzipped sizes of the real build, so the numbers on the page are never typed by hand. */
function sizes(): Record<string, number> {
  // A fresh clone has no dist/ yet, and without it the page has no numbers to show.
  // css.d.ts is written last, so a build that stopped halfway is done again. So is one older than the source.
  const done = `${dist}css.d.ts`;
  const built = existsSync(done) ? statSync(done).mtimeMs : 0;
  const source = readdirSync(`${root}src`, { recursive: true }).map((file) => statSync(`${root}src/${file}`).mtimeMs);
  if (built < Math.max(...source)) {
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

const site = fileURLToPath(new URL('.', import.meta.url));
const known = sizes();

export default defineConfig({
  root: site,
  appType: 'mpa',
  define: { __SIZES__: JSON.stringify(known) },
  plugins: [finishPages(known)],
  build: {
    outDir: '../site-dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      input: ['404.html', ...pages.map((page) => `${page && `${page}/`}index.html`)].map((file) => site + file),
    },
  },
});
