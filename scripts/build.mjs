// Makes dist/ and registry.json from src/. With --check it only tells whether they are up to date.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const out = check ? mkdtempSync(join(tmpdir(), 'pwa-ui-')) : join(root, 'dist');
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((item) => item.isDirectory() ? walk(join(dir, item.name)) : [join(dir, item.name)]);
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const parts = JSON.parse(read(join(root, 'src/parts.json')));
const { version } = JSON.parse(read(join(root, 'package.json')));
const banner = { js: `/*! PWA UI ${version} | MIT | https://github.com/pwalive/pwa-ui */` };

if (!check) rmSync(out, { recursive: true, force: true });
const common = { absWorkingDir: root, bundle: true, format: 'esm', target: 'es2022', charset: 'utf8', external: ['react'], jsx: 'automatic', legalComments: 'none' };
const files = (dir) => readdirSync(join(root, 'src', dir)).filter((name) => /\.tsx?$/.test(name)).map((name) => `src/${dir}/${name}`);
// For bundlers and import maps: one file per part, shared code in shared files.
await build({ ...common, entryPoints: ['src/index.ts', 'src/core.ts', 'src/texts.ts', 'src/languages.ts', 'src/react/index.ts', ...files('elements'), ...files('lang')], outbase: 'src', outdir: out, splitting: true, chunkNames: 'shared/[name]-[hash]', banner });
// "use client" must be the first line for React Server Components.
for (const file of walk(join(out, 'react'))) writeFileSync(file, `'use client';\n${read(file).replace(/^\s*['"]use client['"];\n/gm, '')}`);
// For one script tag.
await build({ ...common, entryPoints: ['src/all.ts'], outfile: join(out, 'pwa-ui.min.js'), minify: true, banner });
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', root, '--emitDeclarationOnly', '--outDir', join(out, 'types')], { stdio: 'inherit' });
// Node's own rules for types want file endings.
for (const file of walk(join(out, 'types'))) writeFileSync(file, read(file).replace(/((?:from|import) ?\(?['"])(\.{1,2}\/[^'"]+)(['"])/g, (all, before, path, after) => /\.js$/.test(path) ? all : `${before}${path}.js${after}`));

// ---- registry.json, for `npx shadcn add pwalive/pwa-ui/<part>`
function needs(path, found = new Set()) {
  if (found.has(path)) return found;
  found.add(path);
  for (const [, name] of read(join(root, path)).matchAll(/(?:from|import) ['"](\.[^'"]+)['"]/g)) {
    const base = posix.join(posix.dirname(path), name);
    needs(['.ts', '.tsx'].map((end) => base + end).find((file) => existsSync(join(root, file))), found);
  }
  return found;
}
const item = (name, title, description, entries, more = {}) => ({ name, type: 'registry:component', title, description, ...more,
  files: [...new Set(entries.flatMap((entry) => [...needs(entry)]))].sort().map((path) => ({ path, type: 'registry:component', target: `components/pwa-ui/${path.slice(4)}` })) });
const theme = { css: Object.fromEntries([...read(join(root, 'src/shadcn.css')).matchAll(/([^{}*/]+)\{([^}]+)\}/g)].map(([, selector, body]) => [selector.trim(), Object.fromEntries(body.trim().split(';').filter((line) => line.trim()).map((line) => { const at = line.indexOf(':'); return [line.slice(0, at).trim(), line.slice(at + 1).trim()]; }))])) };
const registry = { $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'pwa-ui', homepage: 'https://www.pwa.live/projects/pwa-ui/', items: [
  ...parts.map((part) => item(part.id, part.title, part.text, [`src/react/${part.id}.tsx`], theme)),
  item('hooks', 'React Hooks', 'useInstall, useOnline, useUpdate, usePush, useAwake, useTheme and useSync, for your own design.', ['src/react/hooks.ts']),
  item('languages', 'Languages', 'The built-in words in ten more languages.', ['src/languages.ts']),
  item('all', 'Everything', 'All parts, all hooks and all languages.', ['src/react/index.ts', 'src/languages.ts'], theme),
] };
const anchor = (title) => title.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replaceAll(' ', '-');
const table = parts.map((part) => `| [${part.title}](docs/parts.md#${anchor(part.title)}) | ${part.text} |`).join('\n');
const readme = read(join(root, 'README.md')).replace(/<!-- parts -->\n[\s\S]*<!-- \/parts -->/, () => `${table}\n`).replace(/(\| --- \| --- \|\n)(?:\| \[[\s\S]*?\|\n)+(?=\n)/, () => `| --- | --- |\n${table}\n`);
const llms = `# PWA UI

> Ready-made parts for Progressive Web Apps: install prompt, updates, offline, notifications, app layout. Web components with React wrappers and a shadcn registry. No dependencies, MIT license.

Rules for using it:
- React and shadcn/ui: \`npx shadcn@latest add pwalive/pwa-ui/<part>\`, then import from \`@/components/pwa-ui/react/<part>\`. Attributes in camelCase, events as onInstallAccepted.
- Other frameworks: \`npm install github:pwalive/pwa-ui\`, then \`import '@pwalive/pwa-ui'\`. Plain HTML: serve dist/pwa-ui.min.js yourself.
- \`way\`, \`state\` and \`inline\` are for previews. Do not use them in a real app.
- The update message needs a service worker that waits, and calls skipWaiting() only after the message { type: 'SKIP_WAITING' }.
- Nothing is shown when a feature is missing or the app is installed. That is intended.

## Parts

${parts.map((part) => `- [${part.title}](https://github.com/pwalive/pwa-ui/blob/main/docs/parts.md#${anchor(part.title)}) (${part.id}): ${part.text}`).join('\n')}

## Documentation

- [All attributes, events and methods](https://github.com/pwalive/pwa-ui/blob/main/docs/parts.md)
- [Colors, languages, hooks, frameworks](https://github.com/pwalive/pwa-ui/blob/main/docs/guide.md)
- [How to build the service worker and manifest: PWA Skills](https://github.com/pwalive/pwa-skills)
`;
const text = `${JSON.stringify(registry, null, 2)}\n`;

if (check) {
  const at = (dir) => new Map(walk(dir).map((file) => [relative(dir, file).replaceAll('\\', '/'), read(file)]));
  const [now, made] = [existsSync(join(root, 'dist')) ? at(join(root, 'dist')) : new Map(), at(out)];
  rmSync(out, { recursive: true, force: true });
  const old = [...new Set([...now.keys(), ...made.keys()])].filter((name) => now.get(name) !== made.get(name));
  if (!existsSync(join(root, 'registry.json')) || read(join(root, 'registry.json')) !== text) old.push('registry.json');
  if (read(join(root, 'README.md')) !== readme) old.push('README.md');
  if (!existsSync(join(root, 'llms.txt')) || read(join(root, 'llms.txt')) !== llms) old.push('llms.txt');
  if (old.length) { console.error(`Not up to date, run "npm run build": ${old.slice(0, 8).join(', ')}`); process.exit(1); }
  console.log('All built files are up to date.');
} else {
  mkdirSync(resolve(out), { recursive: true });
  writeFileSync(join(root, 'registry.json'), text); writeFileSync(join(root, 'README.md'), readme); writeFileSync(join(root, 'llms.txt'), llms);
  console.log(`Built ${parts.length} parts.`);
}
