// Builds everything that goes to npm into dist/.
import { execFile } from 'node:child_process';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { browserslistToTargets, transform } from 'lightningcss';
import { build } from 'vite';

const run = promisify(execFile);
const targets = browserslistToTargets(['chrome 111', 'safari 16.4', 'firefox 113']);
// Angular's compiler, started with Node itself. Windows cannot start `npx` from a script.
const angular = new URL(import.meta.resolve('@angular/compiler-cli/package.json'));
const ngc = fileURLToPath(new URL(JSON.parse(await readFile(angular, 'utf8')).bin.ngc, angular));
const external = ['react', 'vue', 'solid-js', '@angular/core', './index.js'];

await rm('dist', { recursive: true, force: true });
await mkdir('dist/themes', { recursive: true });

const onLog = (level, log, next) => {
  // Rolldown does keep "use client" at the top of react.js. scripts/size.mjs checks that.
  if (log.code !== 'MODULE_LEVEL_DIRECTIVE') next(level, log);
};

const bundle = (entry, format, name, minify) =>
  build({
    configFile: false,
    publicDir: false,
    logLevel: 'warn',
    build: {
      target: 'es2022',
      outDir: 'dist',
      emptyOutDir: false,
      minify,
      lib: { entry: `src/${entry}.ts`, formats: [format], name: 'RailCraft', fileName: () => name },
      rolldownOptions: { onLog, external: format === 'es' ? external : [] },
    },
  });

// People load this one file straight from a CDN, so it says who made it. The other files are left without it,
// because it would end up in every app that uses them.
const { author, license } = JSON.parse(await readFile('package.json', 'utf8'));
const notice = `/*! RailCraft | Copyright (c) 2026 ${author.name} | ${author.url} | ${license} */`;

const minifyCss = async (from, to) => {
  const { code } = transform({
    filename: from,
    code: await readFile(from),
    minify: true,
    targets,
  });
  await writeFile(to, code);
  return code.toString();
};

const themes = (await readdir('src/themes')).filter((file) => file.endsWith('.css')).sort();

await Promise.all([
  ...['index', 'element', 'react', 'vue', 'svelte', 'solid'].map((entry) => bundle(entry, 'es', `${entry}.js`, true)),
  bundle('global', 'iife', 'railcraft.global.js', true),
  // Angular's own compiler writes the format that Angular apps expect from a library.
  // The same run writes the type definitions of every entry.
  run(process.execPath, [ngc, '-p', 'tsconfig.build.json']),
  minifyCss('src/railcraft.css', 'dist/railcraft.css'),
  Promise.all(themes.map((file) => minifyCss(`src/themes/${file}`, `dist/themes/${file}`))).then((all) =>
    writeFile('dist/themes/all.css', all.join('')),
  ),
]);

const script = await readFile('dist/railcraft.global.js', 'utf8');
await writeFile('dist/railcraft.global.js', `${notice}\n${script}`);

for (const file of await readdir('dist/.ngc')) {
  if (file.endsWith('.d.ts') || file === 'angular.js') {
    await rename(`dist/.ngc/${file}`, `dist/${file}`);
  }
}
await rm('dist/.ngc', { recursive: true });

// TypeScript 6 refuses to import a CSS file that has no types.
await writeFile('dist/css.d.ts', 'export {};\n');

console.log(`Built dist/ with ${themes.length} extra themes.`);
