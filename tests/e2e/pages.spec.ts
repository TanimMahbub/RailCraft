import { expect, test } from '@playwright/test';

const site = 'https://railcraft.tanimmahbub.com';
const local = 'http://localhost:4174';
const slugs = ['', 'react', 'vue', 'angular', 'svelte', 'solid', 'wordpress'];
const path = (slug: string) => (slug ? `/${slug}/` : '/');

test('the sitemap lists every page, and robots.txt points to it', async ({ request }) => {
  const sitemap = await (await request.get(`${local}/sitemap.xml`)).text();
  expect([...sitemap.matchAll(/<loc>([^<]+)/g)].map(([, url]) => url)).toEqual(slugs.map((slug) => site + path(slug)));
  expect(await (await request.get(`${local}/robots.txt`)).text()).toContain(`Sitemap: ${site}/sitemap.xml`);
  expect(await (await request.get(`${local}/404.html`)).text()).toContain('noindex');
});

for (const slug of slugs) {
  test(`${path(slug)} is ready for search engines and link previews`, async ({ page, request }) => {
    const html = await (await request.get(local + path(slug))).text();
    // Everything that matters is in the HTML, before any script runs.
    expect(html).toMatch(
      slug ? /<h1>Custom scrollbars for \w+<\/h1>/ : /<b>14<\/b> custom scrollbar themes, <b>\d\.\d KB<\/b>/,
    );
    expect(html).not.toMatch(/<!-- |NaN|undefined|OverlayScrollbars|SimpleBar|malihu/i);

    await page.setContent(html);
    const meta = (name: string) =>
      page.locator(`meta[name="${name}"], meta[property="${name}"]`).getAttribute('content');
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await page.title()).length).toBeLessThanOrEqual(60);
    expect((await meta('description'))!.length).toBeLessThanOrEqual(155);
    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(site + path(slug));
    expect(await meta('og:url')).toBe(site + path(slug));
    expect(await meta('og:title')).toBe(await page.title());
    expect(await meta('twitter:card')).toBe('summary_large_image');
    JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);

    // Who made it, with a link, on every page.
    expect(await meta('author')).toBe('Tanim Mahbub');
    await expect(page.locator('.copyright')).toHaveText('© 2026 Tanim Mahbub');
    const names = page.locator('footer').getByRole('link', { name: 'Tanim Mahbub' });
    await expect(names).toHaveCount(2);
    for (const name of await names.all()) await expect(name).toHaveAttribute('href', 'https://tanimmahbub.com/');

    const picture = (await meta('og:image'))!;
    expect(picture).toMatch(`${site}/og/`);
    const file = await request.get(picture.replace(site, local));
    expect(file.headers()['content-type']).toBe('image/jpeg');
    expect((await file.body()).length).toBeLessThan(300_000);
    await page.goto(picture.replace(site, local));
    expect(
      await page.locator('img').evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]),
    ).toEqual([1200, 630]);
  });
}

for (const slug of slugs.slice(1)) {
  test(`the ${slug} guide works`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(local + path(slug));
      await expect(page.locator('body > rail-bars')).toHaveCount(1);
      const spare = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(spare).toBe(0);
    }

    // Another theme changes the sample and the code.
    await page.locator('#try').getByText('neon', { exact: true }).click();
    await expect(page.locator('#try rail-bars')).toHaveAttribute('theme', 'neon');
    await expect(page.locator('.steps')).toContainText('neon');
    await expect(page.locator('.steps pre code').first()).not.toContainText('glass');
    await expect(page.locator('.guides [aria-current]')).toHaveAttribute('href', path(slug));
    expect(problems).toEqual([]);
  });
}

test('WordPress can show a link to the site as a card', async ({ page, request }) => {
  const html = await (await request.get(`${local}/react/`)).text();
  const address = /type="application\/json\+oembed" href="([^"]+)"/.exec(html)![1];
  const card = await (await request.get(address.replace(site, local))).json();
  expect(card).toMatchObject({ version: '1.0', type: 'rich', thumbnail_url: `${site}/og/react.jpg` });
  const frame = /<iframe src="([^"]+)"/.exec(card.html)![1];

  // What WordPress does: a locked frame with a secret, and messages for the height and the link.
  await page.goto(`${local}/robots.txt`);
  await page.setContent('<iframe width="600" height="200" sandbox="allow-scripts"></iframe>');
  await page.evaluate(
    (src) => {
      Object.assign(window, { heard: [] });
      addEventListener('message', ({ data }) => (window as unknown as { heard: unknown[] }).heard.push(data));
      document.querySelector('iframe')!.src = src;
    },
    `${frame.replace(site, local)}#?secret=abc123DEF4`,
  );
  const heard = () => page.evaluate(() => (window as unknown as { heard: unknown[] }).heard);
  await expect.poll(heard).toContainEqual({ message: 'height', value: 315, secret: 'abc123DEF4' });
  await page.frameLocator('iframe').getByRole('link').click();
  await expect.poll(heard).toContainEqual({ message: 'link', value: `${site}/react/`, secret: 'abc123DEF4' });
});
