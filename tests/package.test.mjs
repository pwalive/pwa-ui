// What people install.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), 'utf8');
const parts = JSON.parse(read('src/parts.json'));
const registry = JSON.parse(read('registry.json'));

test('every part has an element, a React version, a place in the list and a preview in the demo', () => {
  const ids = parts.map((part) => part.id).sort();
  assert.deepEqual(readdirSync(at('src/elements')).map((file) => file.replace('.ts', '')).sort(), ids);
  for (const id of ids) {
    assert.ok(read(`src/elements/${id}.ts`).includes(`define('pwa-${id}'`), id);
    assert.ok(read('src/react/index.ts').includes(`from './${id}'`), id);
    assert.ok(read('src/index.ts').includes(`./elements/${id}'`), id);
    assert.ok(read('demo/demo.js').includes(`id: '${id}'`), id);
  }
});
test('each registry item brings all files that it needs', () => {
  assert.equal(registry.items.length, parts.length + 3);
  for (const item of registry.items) {
    const files = new Set(item.files.map((file) => file.path));
    for (const path of files) {
      assert.ok(existsSync(at(path)), path);
      for (const [, name] of read(path).matchAll(/(?:from|import) ['"](\.[^'"]+)['"]/g)) {
        const wanted = posix.join(posix.dirname(path), name);
        assert.ok(files.has(`${wanted}.ts`) || files.has(`${wanted}.tsx`), `${item.name}: ${path} needs ${name}`);
      }
    }
  }
});
test('no dependencies, and every file in package.json exists', () => {
  const pack = JSON.parse(read('package.json'));
  assert.equal(pack.dependencies, undefined);
  for (const entry of Object.values(pack.exports)) for (const path of typeof entry === 'string' ? [entry] : Object.values(entry)) if (!path.includes('*')) assert.ok(existsSync(at(path)), path);
});
test('nothing is sent anywhere by itself', () => {
  const code = readdirSync(at('src'), { recursive: true }).filter((file) => /\.tsx?$/.test(file)).map((file) => read(`src/${file.replaceAll('\\', '/')}`)).join('\n');
  const addresses = new Set([...code.matchAll(/https?:\/\/[^\s'"`)*]+/g)].map(([address]) => address));
  for (const address of addresses) assert.match(address, /^https:\/\/(www\.pwa\.live|github\.com\/pwalive)\//);
  assert.doesNotMatch(code, /sendBeacon|XMLHttpRequest|eval\(|new Function/);
});
test('the documentation names every attribute and event, and links lead somewhere', () => {
  const docs = read('docs/parts.md');
  const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  for (const { id, title } of parts) {
    const section = docs.split(`\n## ${title}\n`)[1]?.split('\n## ')[0];
    assert.ok(section, title);
    const props = read(`src/react/${id}.tsx`).split('Props {')[1].split('\n}')[0];
    for (const [, name] of props.matchAll(/^ {2}(\w+)\?:/gm)) {
      const word = /^on[A-Z]/.test(name) ? `pwa${kebab(name.slice(2))}` : kebab(name);
      assert.match(section, new RegExp(`[\`" ]${word}[\`="]`), `${title}: ${word}`);
    }
  }
  const anchors = (path) => new Set([...read(path).matchAll(/^#+ (.+)$/gm)].map(([, title]) => title.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replaceAll(' ', '-')));
  for (const page of ['README.md', 'docs/parts.md', 'docs/guide.md', 'CONTRIBUTING.md']) {
    for (const [, link] of read(page).replace(/```[\s\S]*?```/g, '').matchAll(/(?:\]\(|(?:src|srcset)=")([^)"]+)/g)) {
      if (/^https?:/.test(link)) continue;
      const [file, anchor] = link.split('#'); const path = file ? posix.join(posix.dirname(page), file) : page;
      assert.ok(existsSync(at(path)), `${page}: ${link}`);
      if (anchor) assert.ok(anchors(path).has(anchor), `${page}: ${link}`);
    }
  }
});
