// Eleven languages, every word, the same places for values.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const words = (source) => new Map([...source.matchAll(/^  ([a-z_]+): '(.*)',$/gm)].map(([, key, value]) => [key, value]));
const en = words(read('../src/texts.ts'));
const holes = (value) => [...value.matchAll(/\{\w+\}/g)].map(([hole]) => hole).sort().join();
const files = readdirSync(new URL('../src/lang/', import.meta.url));

test('ten languages next to English', () => assert.deepEqual(files.map((file) => file.slice(0, 2)), ['de', 'es', 'fr', 'hi', 'id', 'ja', 'ko', 'pt', 'ru', 'zh']));
for (const file of files) {
  test(`${file} is complete`, () => {
    const own = words(read(`../src/lang/${file}`));
    assert.deepEqual([...own.keys()], [...en.keys()]);
    const same = [];
    for (const [key, value] of own) {
      assert.ok(value.trim(), key);
      assert.equal(holes(value), holes(en.get(key)), key);
      if (value === en.get(key) && value.replace(/\{\w+\}/g, '').length > 13) same.push(key);
    }
    assert.deepEqual(same, [], 'still English');
    assert.ok(read('../src/languages.ts').includes(`./lang/${file.slice(0, 2)}'`));
  });
}
test('every word is used by a part', () => {
  const code = readdirSync(new URL('../src/elements/', import.meta.url)).map((file) => read(`../src/elements/${file}`)).join('');
  assert.deepEqual([...en.keys()].filter((key) => !code.includes(`'${key}'`) && !/^theme_/.test(key)), []);
});
