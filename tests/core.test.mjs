// The rules that need no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { createStore, detectDevice, installStore, manualWay } from '../dist/core.js';
import { addTexts, text } from '../dist/texts.js';

const S = 'AppleWebKit/605.1.15 (KHTML, like Gecko)';
const C = 'AppleWebKit/537.36 (KHTML, like Gecko)';
const DEVICES = [
  // name, user agent, touch points, os, browser, version, tablet, way without the browser's own offer
  ['Safari on iPhone', `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${S} Version/26.0 Mobile/15E148 Safari/604.1`, 5, 'ios', 'safari', 26, false, 'ios-safari'],
  ['Chrome on iPhone', `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${S} CriOS/143.0.7499.92 Mobile/15E148 Safari/604.1`, 5, 'ios', 'chrome', 143, false, 'ios-other'],
  ['Firefox on iPhone', `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${S} FxiOS/146.0 Mobile/15E148 Safari/605.1.15`, 5, 'ios', 'firefox', 146, false, 'ios-other'],
  ['Edge on iPhone', `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${S} Version/18.0 EdgiOS/143.0.3650.75 Mobile/15E148 Safari/604.1`, 5, 'ios', 'edge', 143, false, 'ios-other'],
  ['Safari on iPad', `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${S} Version/26.0 Safari/605.1.15`, 5, 'ios', 'safari', 26, true, 'ios-safari'],
  ['Safari on Mac', `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${S} Version/18.5 Safari/605.1.15`, 0, 'macos', 'safari', 18, false, 'mac-safari'],
  ['Old Safari on Mac', `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${S} Version/16.6 Safari/605.1.15`, 0, 'macos', 'safari', 16, false, 'none'],
  ['Chrome on Windows', `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${C} Chrome/143.0.0.0 Safari/537.36`, 0, 'windows', 'chrome', 143, false, 'none'],
  ['Edge on Windows', `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${C} Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0`, 0, 'windows', 'edge', 143, false, 'none'],
  ['Firefox on Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0', 0, 'windows', 'firefox', 146, false, 'firefox-windows'],
  ['Old Firefox on Windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0', 0, 'windows', 'firefox', 140, false, 'none'],
  ['Chrome on Android', `Mozilla/5.0 (Linux; Android 10; K) ${C} Chrome/143.0.0.0 Mobile Safari/537.36`, 5, 'android', 'chrome', 143, false, 'none'],
  ['Chrome on an Android tablet', `Mozilla/5.0 (Linux; Android 10; K) ${C} Chrome/143.0.0.0 Safari/537.36`, 5, 'android', 'chrome', 143, true, 'none'],
  ['Samsung Internet', `Mozilla/5.0 (Linux; Android 10; K) ${C} SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36`, 5, 'android', 'samsung', 29, false, 'none'],
  ['Firefox on Android', 'Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0', 5, 'android', 'firefox', 146, false, 'android-menu'],
  ['Opera on Windows', `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${C} Chrome/142.0.0.0 Safari/537.36 OPR/126.0.0.0`, 0, 'windows', 'opera', 126, false, 'none'],
  ['Instagram on iPhone', `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${S} Mobile/15E148 Instagram 408.0.0.30.77 (iPhone16,1; iOS 18_7)`, 5, 'ios', 'other', 0, false, 'open-browser'],
  ['An app on Android', `Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP4A; wv) ${C} Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36`, 5, 'android', 'chrome', 143, false, 'open-browser'],
  ['Chromebook', `Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) ${C} Chrome/143.0.0.0 Safari/537.36`, 0, 'chromeos', 'chrome', 143, false, 'none'],
];
for (const [name, agent, touch, os, browser, version, tablet, way] of DEVICES) {
  test(`knows ${name}`, () => {
    const device = detectDevice(agent, touch);
    assert.deepEqual([device.os, device.browser, device.version, device.tablet, manualWay(device)], [os, browser, version, tablet, way]);
  });
}

test('a store tells listeners only about real changes', () => {
  const store = createStore({ a: 1, b: 2 });
  let calls = 0;
  const stop = store.subscribe(() => { calls += 1; });
  store.set({ a: 1 }); assert.equal(calls, 0);
  store.set({ a: 3 }); assert.equal(calls, 1);
  const kept = store.get(); assert.equal(store.get(), kept, 'the same object until something changes, for React');
  stop(); store.set({ a: 4 }); assert.equal(calls, 1);
});

test('words: region, then language, then English, and your own', () => {
  addTexts('xx', { retry: 'Nochmal {n}' });
  addTexts('xx-YY', { back: 'Zruck' });
  assert.equal(text('xx-YY', 'back'), 'Zruck');
  assert.equal(text('xx-YY', 'retry', { n: 2 }), 'Nochmal 2');
  assert.equal(text('xx-YY', 'close'), 'Close');
  assert.equal(text('xx', 'install_title', { name: 'A{b}' }), 'Install A{b}');
});

test('QR codes: the same as those of a known library, at all 20 sizes', async () => {
  const made = await build({ entryPoints: [fileURLToPath(new URL('../src/qr.ts', import.meta.url))], write: false, format: 'esm', charset: 'utf8' });
  const { qrCode, qrPicture } = await import(`data:text/javascript;base64,${Buffer.from(made.outputFiles[0].contents).toString('base64')}`);
  // qr.json has the fingerprints of the codes from the Python library "qrcode", one for each of the 8 allowed patterns.
  for (const { size, text: words, prints } of JSON.parse(readFileSync(new URL('./qr.json', import.meta.url)))) {
    const code = qrCode(words);
    assert.equal(code.length, size * 4 + 17, words);
    const print = createHash('sha256').update(code.map((row) => row.map(Number).join('')).join('\n')).digest('hex').slice(0, 16);
    assert.ok(prints.includes(print), `size ${size}`);
  }
  assert.equal(qrCode('x'.repeat(667)), null, 'too long for phones to read well');
  assert.match(qrPicture(qrCode('a'), 'Label'), /^<svg viewBox="-4 -4 29 29" role="img" aria-label="Label"/);
});

test('everything loads on a server', async () => {
  for (const file of ['index', 'languages', 'react/index', 'pwa-ui.min']) await import(`../dist/${file}.js`);
  assert.deepEqual(installStore.get(), { way: 'none', ready: false, installed: false, direct: false, known: false });
});

test('React draws every part on the server', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const parts = await import('../dist/react/index.js');
  assert.equal(renderToString(createElement(parts.InstallPrompt, { afterVisits: 2, manual: true, inline: false, className: 'x', onInstallAccepted() {} })), '<pwa-install-prompt after-visits="2" manual="" class="x"></pwa-install-prompt>');
  assert.equal(renderToString(createElement(parts.TabBar, null, createElement('a', { href: '/' }, 'Home'))), '<pwa-tab-bar><a href="/">Home</a></pwa-tab-bar>');
  function Facts() { const { ready } = parts.useInstall(); return createElement('i', null, `${ready} ${parts.useOnline()} ${parts.useUpdate().state} ${parts.usePush().status} ${parts.useAwake().on} ${parts.useTheme().theme} ${parts.useSync().pending}`); }
  assert.equal(renderToString(createElement(Facts)), '<i>false true none unknown false system 0</i>');
});
