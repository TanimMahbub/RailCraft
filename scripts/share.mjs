// Draws the link preview of every page (site/public/og/), the README picture and the banners for posts (share-images/).
// Run it after the themes, the look of the site or the file sizes change: npm run share
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({ configFile: `${root}site/vite.config.ts` });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1600, height: 1400 } });

async function draw(card, path) {
  await page.goto(`${server.resolvedUrls.local[0]}share/?card=${card}`);
  const art = page.locator('.art');
  await art.waitFor();
  await page.evaluate(() => document.fonts.ready);
  // The link preview stays under 300 KB, or WhatsApp may leave it out.
  await art.screenshot({ path, ...(path.endsWith('.jpg') && { quality: 92 }) });
  console.log(path.replace(root, ''));
}

await mkdir(`${root}share-images`, { recursive: true });
await mkdir(`${root}site/public/og`, { recursive: true });
for (const name of ['home', 'react', 'vue', 'angular', 'svelte', 'solid', 'wordpress']) {
  await draw(`og-${name}`, `${root}site/public/og/${name}.jpg`);
}
await draw('themes', `${root}site/public/themes.jpg`);
for (const post of ['launch', 'themes', 'light', 'route']) {
  for (const shape of ['tall', 'wide']) await draw(`${post}-${shape}`, `${root}share-images/${post}-${shape}.png`);
}

// The icon as a picture, for browsers and home screens that don't take SVG.
await page.goto(`${server.resolvedUrls.local[0]}icon.svg`);
for (const [size, file] of [
  [96, 'icon-96.png'],
  [180, 'apple-touch-icon.png'],
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.evaluate((full) => {
    // Home screens round the corners themselves.
    if (full) document.querySelector('rect').setAttribute('rx', '0');
  }, size === 180);
  await page.screenshot({ path: `${root}site/public/${file}`, omitBackground: true });
}

await browser.close();
await server.close();
