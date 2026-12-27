import { readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const THEMES = ['line', ...readdirSync('src/themes').map((file) => file.replace('.css', ''))];

/** One box with both bars and the theme's own arrows. */
async function open(page: Page, theme: string) {
  await page.goto('themes.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate((theme) => {
    document.body.innerHTML = '<div id="area" style="width:300px;height:300px;overflow:auto"><p></p></div>';
    document.querySelector('p')!.style.cssText = 'width:1500px;height:1500px;margin:0';
    window.railcraft('#area', { theme, arrows: true });
  }, theme);
}

const middle = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};

/** How far each part and its paint are from the middle of the rail, and how thick they are. */
const parts = (track: Element) => {
  const y = track.getAttribute('axis') === 'y';
  const across = (el: Element) => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return y ? [left, right] : [top, bottom];
  };
  const [from, to] = across(track);
  return [track, ...track.children].map((el) => {
    const [start, end] = across(el);
    const paint = getComputedStyle(el, '::before');
    const side = (name: 'Start' | 'End') =>
      parseFloat(paint[`insetBlock${name}`]) + parseFloat(paint[`marginBlock${name}`]) || 0;
    return {
      name: el.localName + (el.getAttribute('to') ?? ''),
      off: (start + end - from - to) / 2,
      paintOff: (side('Start') - side('End')) / 2,
      thick: parseFloat(paint.blockSize) || 0,
    };
  });
};

for (const theme of THEMES) {
  test(`${theme}: grows evenly under the pointer, so nothing seems to shake`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, theme);

    for (const axis of ['y', 'x']) {
      const track = page.locator(`#area rail-track[axis=${axis}]`);
      for (const part of ['rail-track', 'rail-handle', 'rail-arrow[to=start]', 'rail-arrow[to=end]']) {
        const scope = `#area rail-track[axis=${axis}]`;
        await page.mouse.move(600, 600);
        const rest = await track.evaluate(parts);
        await page.mouse.move(...(await middle(page, part === 'rail-track' ? scope : `${scope} ${part}`)));
        expect(await track.evaluate((el) => el.matches(':hover'))).toBe(true);
        for (const { name, off, paintOff } of [...rest, ...(await track.evaluate(parts))]) {
          expect(Math.abs(off), `${axis} ${name}`).toBeLessThan(0.05);
          expect(Math.abs(paintOff), `${axis} ${name} paint`).toBeLessThan(0.05);
        }
      }
    }
  });
}

test('the bar and its arrows grow smoothly', async ({ page }) => {
  for (const theme of ['line', 'glass', 'trail', 'railway']) {
    await open(page, theme);
    const times = await page
      .locator('#area rail-track[axis=y]')
      .evaluate((track) =>
        [track, ...track.children].flatMap((el) =>
          [getComputedStyle(el, '::before'), ...(el.localName === 'rail-arrow' ? [getComputedStyle(el)] : [])]
            .filter((style) => style.content !== 'none')
            .map((style) => [style.transitionDuration, style.transitionProperty.includes('block-size')].join()),
        ),
      );
    expect(new Set(times), theme).toEqual(new Set(['0.18s,true']));
  }
});

test('arrows keep up with the thickness of the bar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of THEMES) {
    await open(page, theme);
    const size = (thick: string) =>
      page.evaluate((thick) => {
        const area = document.querySelector<HTMLElement>('#area')!;
        area.style.setProperty('--rail-size', thick);
        area.style.setProperty('--rail-size-hover', thick);
        return area.querySelector('rail-arrow')!.getBoundingClientRect().height;
      }, thick);
    expect(await size('30px'), theme).toBeGreaterThan(await size('8px'));
  }
});
