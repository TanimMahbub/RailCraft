import { expect, test } from '@playwright/test';

for (const name of ['react', 'vue', 'angular', 'svelte', 'solid', 'element', 'script']) {
  test(`${name}: mounts, scrolls, changes theme and cleans up`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      // Firefox before 159 says this about any page that moves something in a scroll listener,
      // which is what RailCraft has to do there.
      if (message.text().includes('scroll-linked positioning effect')) return;
      if (['error', 'warning'].includes(message.type())) problems.push(message.text());
    });

    await page.goto(`frameworks/${name}.html`);
    const bars = page.locator('#area > rail-bars');
    await expect(bars).toHaveCount(1);
    await expect(bars).toHaveAttribute('theme', 'line');
    await expect(bars).toHaveAttribute('hide', 'leave');
    await expect(bars).toHaveAttribute('cursor', 'grab');
    await expect(bars).toHaveAttribute('arrows', '');
    await expect(bars.locator('rail-track[axis=y] rail-arrow')).toHaveCount(2);
    await expect(bars.locator('rail-track[axis=y]')).toBeAttached();
    await expect(bars.locator('rail-track[axis=x]')).toBeHidden();

    const handle = bars.locator('[axis=y] rail-handle');
    const before = (await handle.boundingBox())!;
    await page.locator('#area').evaluate((el) => (el.scrollTop = 350));
    await expect.poll(async () => (await handle.boundingBox())!.y).toBeGreaterThan(before.y + 50);

    await page.click('#theme');
    await expect(bars).toHaveAttribute('theme', 'glass');
    await expect(bars).toHaveAttribute('cursor', 'grab');
    await expect(bars).toHaveAttribute('arrows', '');
    await expect(bars).toHaveCount(1);
    await page.click('#remove');
    await expect(page.locator('#area > rail-bars')).toHaveCount(0);
    expect(problems).toEqual([]);
  });
}

test('the Vue directive and the Svelte action work too', async ({ page }) => {
  for (const name of ['vue', 'svelte']) {
    await page.goto(`frameworks/${name}.html`);
    const bars = page.locator('#second > rail-bars');
    await expect(bars).toHaveAttribute('theme', 'line');
    await page.click('#theme');
    await expect(bars).toHaveAttribute('theme', 'glass');
  }
});

test('the script tag also brings the <rail-craft> element, with all its options', async ({ page }) => {
  await page.goto('frameworks/script.html');
  const bars = page.locator('#tag > rail-bars');
  await expect(bars).toHaveCount(1);
  await expect(bars).toHaveAttribute('theme', 'glass');
  await expect(bars).toHaveAttribute('hide', 'leave');
  await expect(bars).toHaveAttribute('arrows', 'bold');
  const handle = bars.locator('[axis=y] rail-handle');
  const before = (await handle.boundingBox())!;
  await page.locator('#tag').evaluate((el) => (el.scrollTop = 350));
  await expect.poll(async () => (await handle.boundingBox())!.y).toBeGreaterThan(before.y + 50);
});
