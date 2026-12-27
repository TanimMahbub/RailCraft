import { expect, test } from '@playwright/test';

for (const width of [390, 720, 1440]) {
  test(`the demo site works at ${width}px`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 800 });
    await page.goto('http://localhost:4174/');

    await expect(page.locator('.panel > rail-bars')).toHaveCount(14);
    await expect(page.locator('body')).not.toContainText(/NaN|undefined|SimpleBar|OverlayScrollbars|malihu/i);
    const spare = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(spare).toBe(0);

    // Drag the train.
    const land = page.locator('#panorama');
    const train = (await land.locator('[axis=x] rail-handle').boundingBox())!;
    const at = [train.x + train.width * 0.7, train.y + train.height * 0.4] as const;
    await page.mouse.move(...at);
    await page.mouse.down();
    await page.mouse.move(at[0] + width * 0.3, at[1], { steps: 4 });
    await page.mouse.up();
    expect(await land.evaluate((el) => el.scrollLeft)).toBeGreaterThan(300);

    // Put another theme on the page.
    const neon = page.locator('[data-theme=neon]');
    await neon.click();
    await expect(neon).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('body > rail-bars')).toHaveAttribute('theme', 'neon');

    // Change a setting and read the code it gives.
    await page.locator('#tiles label', { has: page.locator('[value=bead]') }).click();
    await page.locator('#p-size').fill('20');
    await expect(page.locator('#play-code')).toContainText("theme: 'bead'");
    await expect(page.locator('#play-code')).toContainText('--rail-size: 20px');

    await page.getByText('Hand', { exact: true }).click();
    await expect(page.locator('#play-code')).toContainText("cursor: 'hand'");
    await expect(page.locator('#sheet > rail-bars')).toHaveAttribute('cursor', 'hand');
    await page.locator('#swatches label').nth(3).click();
    await expect(page.locator('#play-code')).toContainText('--rail-color: #1f9d63');
    await page.getByRole('button', { name: 'Start over' }).click();
    await expect(page.locator('#play-code')).not.toContainText('--rail-size');

    // The live boxes.
    const lines = page.locator('#grow p');
    const before = await lines.count();
    await page.getByRole('button', { name: 'Add a message' }).click();
    await expect(lines).toHaveCount(before + 1);

    await page.getByRole('tab', { name: 'Angular' }).click();
    await expect(page.locator('#setup-code')).toContainText("from 'railcraft/angular'");
    expect(problems).toEqual([]);
  });
}

test('nothing draws over the sticky top bar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('http://localhost:4174/');
  await expect(page.locator('.panel > rail-bars')).toHaveCount(14);
  const shoot = async (under: string) => {
    await page.locator(under).evaluate((el) => scrollBy(0, el.getBoundingClientRect().top - 20));
    await expect(page.locator('.top [data-here]')).toHaveText('Playground');
    return page.screenshot({ animations: 'disabled', clip: { x: 0, y: 0, width: 1440, height: 68 } });
  };
  const clear = await shoot('#playground .intro');
  for (const under of ['#tiles', '#stage']) {
    expect((await shoot(under)).equals(clear), `${under} stays below the top bar`).toBe(true);
  }
});
