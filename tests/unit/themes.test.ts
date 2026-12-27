import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const files = readdirSync('src/themes');

test.each(files)('%s only styles its own theme', (file) => {
  const name = file.replace('.css', '');
  const css = readFileSync(`src/themes/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...css.matchAll(/([^{};]+)\{/g)].flatMap(([, list]) => list.split(/,(?![^(]*\))/));
  expect(selectors.length).toBeGreaterThan(0);
  for (const selector of selectors) {
    expect(selector.trim()).toMatch(new RegExp(`^rail-bars\\[theme='${name}'\\]`));
  }
});

test('the type and the README list every theme', () => {
  const types = readFileSync('src/index.ts', 'utf8');
  const readme = readFileSync('README.md', 'utf8');
  for (const name of ['line', ...files.map((file) => file.replace('.css', ''))]) {
    expect(types).toContain(`| '${name}'`);
    expect(readme).toContain(`\`${name}\``);
  }
});
