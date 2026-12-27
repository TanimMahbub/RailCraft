// Fails when a file in dist/ outgrows its budget. Sizes are gzipped bytes.
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const budgets = {
  'index.js': 2800,
  'railcraft.global.js': 2600,
  'railcraft.css': 1650,
  'element.js': 500,
  'react.js': 600,
  'vue.js': 600,
  'svelte.js': 300,
  'solid.js': 400,
  'angular.js': 900,
};
for (const file of await readdir('dist/themes')) {
  if (file !== 'all.css') budgets[`themes/${file}`] = 800;
}

let failed = false;
for (const [file, budget] of Object.entries(budgets)) {
  const size = gzipSync(await readFile(`dist/${file}`), { level: 9 }).length;
  const over = size > budget;
  failed ||= over;
  console.log(`${over ? 'TOO BIG' : 'ok     '} ${file.padEnd(24)} ${size} of ${budget} bytes`);
}

if (!(await readFile('dist/react.js', 'utf8')).startsWith('"use client"')) {
  console.log('dist/react.js lost its "use client" line, so Next.js would refuse it.');
  failed = true;
}
process.exitCode = failed ? 1 : 0;
