import { expect, test, type Page } from '@playwright/test';
import type { railcraft as Railcraft } from '../../src/index';

declare global {
  interface Window {
    railcraft: typeof Railcraft;
    ready: boolean;
  }
}

/** Puts `html` on the page and gives `#area` a scrollbar. */
async function mount(page: Page, html: string, options: object = {}) {
  await page.goto('core.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(
    ([markup, opts]) => {
      document.querySelector('#stage')!.innerHTML = markup as string;
      window.railcraft('#area', opts as object);
    },
    [html, options],
  );
  await settle(page);
}

const settle = (page: Page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 50)))),
  );

const scrollTo = async (page: Page, top: number, left = 0) => {
  await page.evaluate(([t, l]) => document.querySelector('#area')!.scrollTo(l, t), [top, left]);
  await settle(page);
};

/** Where things are, relative to the inside edge of the scrolling element. */
const look = (page: Page) =>
  page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('#area')!;
    const base = el.getBoundingClientRect();
    const rect = (selector: string) => {
      const node = el.querySelector<HTMLElement>(`:scope > rail-bars ${selector}`)!;
      const r = node.getBoundingClientRect();
      const left = r.left - base.left - el.clientLeft;
      const top = r.top - base.top - el.clientTop;
      return {
        shown: r.width > 0,
        left: Math.round(left),
        top: Math.round(top),
        right: Math.round(left + r.width),
        bottom: Math.round(top + r.height),
        width: Math.round(r.width),
        height: Math.round(r.height),
      };
    };
    return {
      view: rect('rail-view'),
      y: rect('[axis=y]'),
      x: rect('[axis=x]'),
      handleY: rect('[axis=y] rail-handle'),
      handleX: rect('[axis=x] rail-handle'),
      scrollTop: el.scrollTop,
      scrollLeft: el.scrollLeft,
      maxTop: el.scrollHeight - el.clientHeight,
      maxLeft: el.scrollWidth - el.clientWidth,
      width: el.clientWidth,
      height: el.clientHeight,
    };
  });

const TALL = '<div id="area" class="area"><div class="tall"></div></div>';

test('the handle follows the scroll from end to end', async ({ page }) => {
  await mount(page, TALL);
  const start = await look(page);
  expect(start.y.shown).toBe(true);
  expect(start.x.shown).toBe(false);
  expect(start.handleY.top).toBe(start.y.top);
  expect(start.handleY.height).toBe(Math.round(start.y.height / 5));

  await scrollTo(page, 600);
  const middle = await look(page);
  expect(middle.handleY.top - middle.y.top).toBeCloseTo((middle.y.height - middle.handleY.height) / 2, -0.5);

  await scrollTo(page, 9999);
  const end = await look(page);
  expect(end.scrollTop).toBe(1200);
  expect(Math.abs(end.handleY.bottom - end.y.bottom)).toBeLessThanOrEqual(1);
});

for (const [name, style] of [
  ['plain', ''],
  ['padding', 'padding: 24px 32px 40px 16px'],
  ['border', 'border: 7px solid; border-radius: 20px'],
  ['flex with a gap', 'display: flex; flex-direction: column; gap: 30px; padding: 10px'],
  ['grid', 'display: grid; gap: 30px; padding: 10px'],
  ['odd size', 'width: 300.5px; height: 299.4px'],
  ['position: absolute', 'position: absolute; top: 40px; left: 50px'],
  ['position: fixed', 'position: fixed; top: 40px; left: 50px'],
  ['border-box', 'box-sizing: border-box; padding: 20px; border: 3px solid'],
]) {
  test(`stays pinned and leaves the scroll size alone: ${name}`, async ({ page }) => {
    const html = `<div id="area" class="area" style="${style}"><div class="tall wide" style="flex: none"></div></div>`;
    await page.goto('core.html');
    await page.waitForFunction(() => window.ready);
    const before = await page.evaluate((markup) => {
      document.querySelector('#stage')!.innerHTML = markup;
      const el = document.querySelector<HTMLElement>('#area')!;
      el.style.setProperty('scrollbar-width', 'none');
      return [el.scrollWidth, el.scrollHeight, el.clientWidth, el.clientHeight];
    }, html);
    await page.evaluate(() => void window.railcraft('#area'));

    for (const [top, left] of [
      [0, 0],
      [13, 5],
      [500, 400],
      [9999, 0],
      [9999, 9999],
      [0, 9999],
    ]) {
      await scrollTo(page, top, left);
      const now = await look(page);
      const at = `scrolled to ${top}, ${left}`;
      expect(Math.abs(now.view.top), at).toBeLessThanOrEqual(1);
      expect(Math.abs(now.view.left), at).toBeLessThanOrEqual(1);
      expect(Math.abs(now.view.right - now.width), at).toBeLessThanOrEqual(1);
      expect(Math.abs(now.view.bottom - now.height), at).toBeLessThanOrEqual(1);
    }
    const after = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>('#area')!;
      return [el.scrollWidth, el.scrollHeight, el.clientWidth, el.clientHeight];
    });
    expect(after).toEqual(before);
  });
}

test('dragging the handle scrolls, and the press does not reach the page', async ({ page }) => {
  await mount(page, TALL);
  await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('#area')!;
    el.style.scrollBehavior = 'smooth';
    el.addEventListener('click', () => (document.title = 'clicked'));
  });
  const { handleY, y } = await look(page);
  const box = (await page.locator('#area rail-handle').first().boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 5);
  await page.mouse.down();
  await page.mouse.move(x + 90, box.y + 5 + (y.height - handleY.height) / 2, { steps: 4 });
  await settle(page);
  expect(Math.abs((await look(page)).scrollTop - 600)).toBeLessThanOrEqual(6);
  // Past the end of the track, but still inside the window.
  await page.mouse.move(x, box.y + 600);
  await settle(page);
  expect((await look(page)).scrollTop).toBe(1200);
  await page.mouse.up();
  await page.mouse.move(x, box.y);
  await settle(page);
  expect((await look(page)).scrollTop).toBe(1200);
  expect(await page.title()).not.toBe('clicked');
  expect(await page.locator('[data-railcraft-grab], rail-track[drag]').count()).toBe(0);
});

test('pressing the track moves the handle there, and keeps focus where it was', async ({ page }) => {
  await mount(page, `<input id="field">${TALL}`);
  await page.focus('#field');
  const box = (await page.locator('#area rail-track[axis=y]').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(async () => Math.abs((await look(page)).scrollTop - 600)).toBeLessThanOrEqual(3);
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('field');
});

test('the wheel works on top of the scrollbar', async ({ page }) => {
  await mount(page, TALL);
  const box = (await page.locator('#area rail-track[axis=y]').boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 100);
  await page.mouse.wheel(0, 200);
  await expect.poll(async () => (await look(page)).scrollTop).toBeGreaterThan(100);
});

test('it follows content that grows, shrinks, is replaced or disappears', async ({ page }) => {
  await mount(page, TALL);
  const height = async () => (await look(page)).handleY.height;
  const run = async (change: (el: HTMLElement) => void) => {
    await page.evaluate(`(${change})(document.querySelector('#area'))`);
    await settle(page);
  };
  const first = await height();
  await run((el) => ((el.firstElementChild as HTMLElement).style.height = '600px'));
  expect(await height()).toBeGreaterThan(first * 2);
  await run((el) => ((el.firstElementChild as HTMLElement).style.height = '100px'));
  expect((await look(page)).y.shown).toBe(false);
  expect((await look(page)).maxTop).toBe(0);
  await run((el) => (el.innerHTML = '<p style="height: 900px; margin: 0">new</p>'));
  const replaced = await look(page);
  expect(replaced.y.shown).toBe(true);
  expect(replaced.maxTop).toBe(600);
  await run((el) => (el.textContent = 'word '.repeat(2000)));
  expect((await look(page)).y.shown).toBe(true);
  await run((el) => (el.style.display = 'none'));
  await run((el) => (el.style.display = ''));
  expect((await look(page)).y.shown).toBe(true);
  await run((el) => (el.style.height = '200px'));
  expect((await look(page)).view.height).toBe(200);
});

test('right-to-left puts the bar on the left and reverses the bottom one', async ({ page }) => {
  await mount(page, '<div id="area" class="area" dir="rtl" style="padding: 20px"><div class="tall wide"></div></div>');
  const start = await look(page);
  expect(start.y.left).toBe(0);
  expect(Math.abs(start.handleX.right - start.x.right)).toBeLessThanOrEqual(1);
  await scrollTo(page, 0, -9999);
  const end = await look(page);
  expect(end.scrollLeft).toBe(-end.maxLeft);
  expect(Math.abs(end.handleX.left - end.x.left)).toBeLessThanOrEqual(1);
  expect(Math.abs(end.view.left)).toBeLessThanOrEqual(1);

  const box = (await page.locator('#area [axis=x] rail-handle').boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 700, box.y, { steps: 3 });
  await page.mouse.up();
  expect((await look(page)).scrollLeft).toBe(0);
});

test('hide: scroll shows the bar only while scrolling', async ({ page }) => {
  await mount(page, TALL, { hide: 'scroll', delay: 700 });
  const track = page.locator('#area rail-track[axis=y]');
  await expect(track).toHaveCSS('opacity', '0');
  await scrollTo(page, 50);
  await expect(track).toHaveCSS('opacity', '1');
  await expect(track).toHaveCSS('opacity', '0');
});

test('hide: leave shows the bar while the pointer is over the area', async ({ page }) => {
  await mount(page, TALL, { hide: 'leave' });
  await page.mouse.move(800, 600);
  const track = page.locator('#area rail-track[axis=y]');
  await expect(track).toHaveCSS('opacity', '0');
  await page.mouse.move(100, 100);
  await expect(track).toHaveCSS('opacity', '1');
  await page.mouse.move(800, 600);
  await expect(track).toHaveCSS('opacity', '0');
});

test('cursor: an arrow, a hand, or a hand that grabs', async ({ page }) => {
  // The box has a cursor of its own. The bar must not take it over.
  await mount(page, TALL.replace('id="area"', 'id="area" style="cursor: help"'));
  const track = page.locator('#area rail-track[axis=y]');
  const handle = track.locator('rail-handle');
  const cursors = async () => [
    await track.evaluate((el) => getComputedStyle(el).cursor),
    await handle.evaluate((el) => getComputedStyle(el).cursor),
  ];
  const use = (cursor?: 'arrow' | 'hand' | 'grab') =>
    page.evaluate((cursor) => void window.railcraft('#area', { cursor }), cursor);

  expect(await cursors()).toEqual(['default', 'default']);
  await use('hand');
  expect(await cursors()).toEqual(['pointer', 'pointer']);
  await use('grab');
  expect(await cursors()).toEqual(['pointer', 'grab']);

  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 10);
  await page.mouse.down();
  expect(await cursors()).toEqual(['grabbing', 'grabbing']);
  await page.mouse.up();
  expect(await cursors()).toEqual(['pointer', 'grab']);
  await use();
  expect(await cursors()).toEqual(['default', 'default']);
});

const WIDE = '<div id="area" class="area"><div class="tall wide"></div></div>';

/** The middle of an arrow button, on the screen. */
const arrowAt = async (page: Page, axis: 'x' | 'y', to: 'start' | 'end') => {
  const box = (await page.locator(`#area [axis=${axis}] > rail-arrow[to=${to}]`).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2] as const;
};
const scrolled = (page: Page) =>
  page.evaluate(() => {
    const { scrollTop, scrollLeft } = document.querySelector('#area')!;
    return [Math.round(scrollTop), Math.round(scrollLeft)];
  });

test('arrows: off by default, and removed again when turned off', async ({ page }) => {
  await mount(page, WIDE);
  const arrows = page.locator('#area rail-arrow');
  const track = page.locator('#area rail-track[axis=y]');
  await expect(arrows).toHaveCount(0);
  const full = (await track.boundingBox())!.height;

  for (const [value, name] of [
    [true, ''],
    ['', ''],
    ['true', ''],
    ['bold', 'bold'],
  ] as const) {
    await page.evaluate((arrows) => void window.railcraft('#area', { arrows: arrows as boolean }), value);
    await expect(arrows).toHaveCount(4);
    await expect(page.locator('#area > rail-bars')).toHaveAttribute('arrows', name);
    expect((await track.boundingBox())!.height).toBeCloseTo(full - 40, 0);
  }
  for (const value of ['false', false]) {
    await page.evaluate(() => void window.railcraft('#area', { arrows: true }));
    await page.evaluate((arrows) => void window.railcraft('#area', { arrows: arrows as boolean }), value);
    await expect(arrows).toHaveCount(0);
    expect((await track.boundingBox())!.height).toBeCloseTo(full, 0);
  }
});

test('arrows: sit at the four ends without touching each other', async ({ page }) => {
  await mount(page, WIDE, { arrows: true });
  const area = (await page.locator('#area').boundingBox())!;
  const [up, down] = [await arrowAt(page, 'y', 'start'), await arrowAt(page, 'y', 'end')];
  const [left, right] = [await arrowAt(page, 'x', 'start'), await arrowAt(page, 'x', 'end')];
  expect(up[1]).toBeLessThan(area.y + 20);
  expect(down[1]).toBeGreaterThan(area.y + area.height - 40);
  expect(down[1]).toBeLessThan(left[1] - 10);
  expect(left[0]).toBeLessThan(area.x + 20);
  expect(right[0]).toBeGreaterThan(area.x + area.width - 40);
  expect(right[0]).toBeLessThan(down[0] - 10);
});

test('arrows: a click scrolls one step, in all four directions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(page, WIDE, { arrows: true });
  await page.mouse.click(...(await arrowAt(page, 'y', 'end')));
  await page.mouse.click(...(await arrowAt(page, 'y', 'end')));
  expect(await scrolled(page)).toEqual([120, 0]);
  await page.mouse.click(...(await arrowAt(page, 'x', 'end')));
  await page.mouse.click(...(await arrowAt(page, 'x', 'end')));
  expect(await scrolled(page)).toEqual([120, 120]);
  await page.mouse.click(...(await arrowAt(page, 'y', 'start')));
  await page.mouse.click(...(await arrowAt(page, 'x', 'start')));
  expect(await scrolled(page)).toEqual([60, 60]);
  // Only the main button counts.
  await page.mouse.click(...(await arrowAt(page, 'y', 'end')), { button: 'right' });
  expect(await scrolled(page)).toEqual([60, 60]);
});

test('arrows: holding one keeps scrolling until it is let go', async ({ page }) => {
  await mount(page, WIDE, { arrows: true });
  const arrow = page.locator('#area [axis=y] > rail-arrow[to=end]');
  await page.mouse.move(...(await arrowAt(page, 'y', 'end')));
  await page.mouse.down();
  await expect(arrow).toHaveAttribute('press');
  await expect.poll(async () => (await scrolled(page))[0]).toBeGreaterThan(300);
  await page.mouse.up();
  await expect(arrow).not.toHaveAttribute('press');
  await settle(page);
  const [stopped] = await scrolled(page);
  await page.waitForTimeout(150);
  expect((await scrolled(page))[0]).toBe(stopped);

  // Taking the scrollbar away stops it too, and leaves nothing behind.
  await scrollTo(page, 0);
  await page.mouse.down();
  await expect.poll(async () => (await scrolled(page))[0]).toBeGreaterThan(150);
  await page.evaluate(() => window.railcraft('#area')!.destroy());
  await settle(page);
  const [left] = await scrolled(page);
  await page.waitForTimeout(150);
  expect((await scrolled(page))[0]).toBe(left);
  expect(await page.locator('#area').evaluate((el) => el.getAttributeNames())).toEqual(['id', 'class']);
});

test('arrows: right to left', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(page, WIDE.replace('id="area"', 'id="area" dir="rtl"'), { arrows: true });
  const [start] = await arrowAt(page, 'x', 'start');
  const end = await arrowAt(page, 'x', 'end');
  expect(end[0]).toBeLessThan(start);
  await page.mouse.click(...end);
  expect(await scrolled(page)).toEqual([0, -60]);
});

test('arrows: both work in a very low box, and do not make it scroll further than its content', async ({ page }) => {
  await mount(page, TALL.replace('id="area"', 'id="area" style="height: 30px"'), { arrows: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await scrollTo(page, 9999);
  expect(await page.locator('#area').evaluate((el) => el.scrollHeight)).toBe(1500);
  const { x, y } = (await page.locator('#area').boundingBox())!;
  await page.mouse.click(x + 292, y + 7);
  expect(await scrolled(page)).toEqual([1410, 0]);
  await page.mouse.click(x + 292, y + 23);
  expect(await scrolled(page)).toEqual([1470, 0]);
});

test('nested areas each get their own bar, and the inner one does not stretch the outer', async ({ page }) => {
  await mount(page, `<div id="outer" class="area" style="height: 250px">${TALL}<p>after</p></div>`);
  await page.evaluate(() => void window.railcraft('#outer'));
  await settle(page);
  expect(await page.locator('#outer > rail-bars').count()).toBe(1);
  expect((await look(page)).y.shown).toBe(true);
  expect(await page.evaluate(() => document.querySelector('#outer')!.scrollHeight)).toBeLessThan(400);
});

test('calling it twice updates, and destroy leaves nothing behind', async ({ page }) => {
  await mount(page, TALL);
  const result = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('#area')!;
    const one = window.railcraft(el);
    const two = window.railcraft(el, { theme: 'glass' });
    const theme = el.querySelector('rail-bars')!.getAttribute('theme');
    const count = el.querySelectorAll('rail-bars').length;
    one.destroy();
    one.update({ theme: 'neon' });
    return { same: one === two, theme, count, html: document.querySelector('#stage')!.innerHTML };
  });
  expect(result).toEqual({ same: true, theme: 'glass', count: 1, html: TALL });
  expect(
    await page.evaluate(() => {
      try {
        window.railcraft('#nope');
      } catch (error) {
        return (error as Error).message;
      }
    }),
  ).toContain('#nope');
});

test('it works inside a dialog in the top layer', async ({ page }) => {
  await page.goto('core.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    document.querySelector('#stage')!.innerHTML =
      '<dialog id="area" style="height: 300px; width: 300px"><div class="tall"></div></dialog>';
    window.railcraft('#area');
    document.querySelector<HTMLDialogElement>('#area')!.showModal();
  });
  await settle(page);
  const now = await look(page);
  expect(now.y.shown).toBe(true);
  expect(Math.abs(now.view.bottom - now.height)).toBeLessThanOrEqual(1);
  await expect(page.locator('#area')).toHaveCSS('position', 'fixed');
});

test('the whole page can have one, and a scroll lock hides it', async ({ page }) => {
  await page.goto('core.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    document.querySelector('#stage')!.innerHTML = '<div style="height: 3000px">long</div>';
    window.railcraft(document.body);
  });
  await settle(page);
  const track = page.locator('body > rail-bars rail-track[axis=y]');
  const handle = track.locator('rail-handle');
  await expect(track).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 99999));
  await settle(page);
  const [bar, rail] = [(await handle.boundingBox())!, (await track.boundingBox())!];
  expect(Math.abs(bar.y + bar.height - (rail.y + rail.height))).toBeLessThanOrEqual(1);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(3000);
  await page.evaluate(() => (document.body.style.overflow = 'hidden'));
  await expect(track).toBeHidden();
  await page.evaluate(() => (document.body.style.overflow = ''));
  await expect(track).toBeVisible();
});

test('browsers without scroll timelines get the same result', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'ScrollTimeline'));
  await mount(page, TALL);
  await scrollTo(page, 9999);
  const end = await look(page);
  expect(Math.abs(end.handleY.bottom - end.y.bottom)).toBeLessThanOrEqual(1);
});

test('a router that swaps the body can start the page bar again', async ({ page }) => {
  await page.goto('core.html');
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    window.railcraft(document.body);
    const next = document.createElement('body');
    next.innerHTML = '<div style="height: 3000px"></div>';
    document.body.replaceWith(next);
    window.railcraft(document.body);
  });
  await expect(page.locator('body > rail-bars')).toHaveCount(1);
  await expect(page.locator('body > rail-bars [axis=y]')).toBeVisible();
});

test('in a very low box the handle stays on its track', async ({ page }) => {
  await mount(page, TALL.replace('id="area"', 'id="area" style="height: 24px"'));
  for (const top of [0, 9999]) {
    await scrollTo(page, top);
    const { y, handleY } = await look(page);
    expect(handleY.top).toBeGreaterThanOrEqual(y.top);
    expect(handleY.bottom).toBeLessThanOrEqual(y.bottom);
  }
});

test('high contrast mode gets the native scrollbar', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced colours');
  await page.emulateMedia({ forcedColors: 'active' });
  await mount(page, TALL);
  await expect(page.locator('#area > rail-bars')).toBeHidden();
  // Playwright hides every scrollbar in headless Firefox, so the value says nothing there.
  if (browserName !== 'firefox') await expect(page.locator('#area')).toHaveCSS('scrollbar-width', 'auto');
});
