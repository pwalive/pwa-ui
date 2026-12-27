// Every part in a real Chrome.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inside, page, pause, start, until } from './help.mjs';

let site;
const pages = {};
before(async () => { site = await start(pages); });
after(() => site.stop());
let count = 0;
async function open(body, { head, size, before: early, path } = {}) {
  const at = path ?? `/t${count += 1}`;
  pages[at] = page(body, head);
  const tab = await site.browser.page(size);
  tab.errors = [];
  if (early) await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: early });
  await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: `window.seen = []; for (const n of ['install-shown','install-accepted','install-dismissed','closed','opened','offline','online','update-later','push-dismissed','share','back','refresh','sync-retry','theme','awake']) addEventListener('pwa-' + n, (e) => seen.push(n)); window.failed = []; addEventListener('error', (e) => failed.push(e.message)); addEventListener('unhandledrejection', (e) => failed.push(String(e.reason)));` });
  assert.equal(await tab.goto(site.url + at), null);
  await tab.run('customElements.whenDefined("pwa-store-badge").then(() => new Promise((r) => setTimeout(r, 60)))');
  return tab;
}
const seen = (tab) => tab.run('seen');
const done = async (tab) => { assert.deepEqual(await tab.run('failed'), []); await tab.close(); };
const agent = (ua, touch = 5) => `Object.defineProperty(navigator, 'userAgent', { get: () => ${JSON.stringify(ua)} }); Object.defineProperty(navigator, 'maxTouchPoints', { get: () => ${touch} });`;
const IPHONE = agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1');
// Chrome sends this event only after some use of a page, so the test sends the same one.
const OFFER = (outcome) => `(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { window.prompts = (window.prompts || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: '${outcome}' }); dispatchEvent(e); return e.defaultPrevented; })()`;

test('install prompt: silent until the browser offers, then installs', async () => {
  const tab = await open('<pwa-install-prompt></pwa-install-prompt>'); const part = inside(tab, 'pwa-install-prompt');
  assert.equal(await part.text(), '');
  assert.equal(await tab.run(OFFER('accepted')), true, 'the browser keeps its own bar away');
  await until(() => part.has('.offer'), 'the offer');
  assert.match(await part.text(), /Install Test App/);
  await part.click('install'); await pause(100);
  assert.equal(await tab.run('prompts'), 1);
  assert.equal(await part.text(), '');
  assert.deepEqual(await seen(tab), ['install-shown', 'install-accepted']);
  await done(tab);
});

test('install prompt: "Not Now" is respected on the next page', async () => {
  const tab = await open('<pwa-install-prompt snooze-days="3"></pwa-install-prompt>', { path: '/snooze' }); const part = inside(tab, 'pwa-install-prompt');
  await tab.run(OFFER('dismissed')); await until(() => part.has('.offer'), 'the offer');
  await part.click('later'); await pause(60);
  assert.equal(await part.text(), '');
  const days = await tab.run('(Number(localStorage.getItem("pwa-ui:snooze:install")) - Date.now()) / 864e5');
  assert.ok(days > 2.9 && days <= 3, String(days));
  await tab.goto(`${site.url}/snooze`); await pause(100); await tab.run(OFFER('accepted')); await pause(100);
  assert.equal(await part.text(), '');
  await tab.run('document.querySelector("pwa-install-prompt").show()'); await pause(100);
  assert.equal(await part.has('dialog[open]'), true, 'the button in your menu still works');
  await tab.run('localStorage.clear()'); await done(tab);
});

test('install prompt: waits for the second visit, with name and icon from the manifest', async () => {
  pages['/m.webmanifest'] = JSON.stringify({ name: 'Long Name of the App', short_name: 'Shorty', icons: [{ src: '/demo/img/icon-512.png', sizes: '512x512' }, { src: '/demo/img/icon-192.png', sizes: '192x192' }], screenshots: [{ src: '/demo/img/icon-512.png', sizes: '512x512', form_factor: 'wide', label: 'Start' }] });
  const options = { path: '/visits', head: '<link rel="manifest" href="/m.webmanifest">' };
  const tab = await open('<pwa-install-prompt after-visits="2"></pwa-install-prompt>', options); const part = inside(tab, 'pwa-install-prompt');
  await tab.run(OFFER('accepted')); await pause(150);
  assert.equal(await part.text(), '');
  await tab.run('sessionStorage.clear()');                                        // a new visit
  await tab.goto(`${site.url}/visits`); await pause(100); await tab.run(OFFER('accepted'));
  await until(() => part.has('.offer img'), 'the offer');
  assert.match(await part.text(), /Install Shorty/);
  assert.match(await tab.run('document.querySelector("pwa-install-prompt").shadowRoot.querySelector("img").src'), /icon-192/);
  await tab.run('localStorage.clear()'); await done(tab);
});

test('install on iPhone: steps in a window, Escape closes it, focus comes back', async () => {
  const tab = await open('<pwa-install-button></pwa-install-button>', { before: IPHONE, size: { width: 390, height: 844 } });
  await tab.run('document.querySelector("pwa-install-button").shadowRoot.querySelector("button").focus()');
  await inside(tab, 'pwa-install-button').click('install'); await pause(400);
  const part = inside(tab, 'pwa-install-prompt');
  assert.equal(await part.has('dialog:modal'), true);
  assert.match(await part.text(), /Add to Home Screen/);
  await tab.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await until(() => tab.run('!document.querySelector("pwa-install-prompt")'), 'the window is gone');
  assert.equal(await tab.run('document.activeElement.localName'), 'pwa-install-button');
  await done(tab);
});

test('install button: not there when nothing can be installed, or in the app', async () => {
  const tab = await open('<pwa-install-button></pwa-install-button>'); const part = inside(tab, 'pwa-install-button');
  assert.equal(await part.has('button'), false);
  await tab.run(OFFER('accepted')); await pause(60); assert.equal(await part.has('button'), true);
  await tab.run('dispatchEvent(new Event("appinstalled"))'); await pause(60); assert.equal(await part.has('button'), false);
  await tab.run('document.querySelector("pwa-install-button").setAttribute("show-installed", "")'); await pause(60);
  assert.equal(await part.text(), 'Installed');
  await done(tab);
});

test('inside Instagram it explains how to get out, and never pops up by itself', async () => {
  const tab = await open('<pwa-install-prompt></pwa-install-prompt>', { before: agent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 408.0') }); const part = inside(tab, 'pwa-install-prompt');
  await pause(150); assert.equal(await part.text(), '');
  await tab.run('document.querySelector("pwa-install-prompt").show()'); await pause(100);
  assert.match(await part.text(), /Instagram opened this page/);
  await done(tab);
});

test('only one floating message at a time, the update first', async () => {
  const tab = await open('<pwa-install-prompt way="prompt"></pwa-install-prompt><pwa-update-toast state="ready"></pwa-update-toast><pwa-push-prompt float state="off"></pwa-push-prompt>');
  await pause(100);
  const shown = () => tab.run('[...document.querySelectorAll("pwa-install-prompt,pwa-update-toast,pwa-push-prompt")].filter((e) => e.shadowRoot.querySelector(".float")).map((e) => e.localName)');
  assert.deepEqual(await shown(), ['pwa-update-toast']);
  await inside(tab, 'pwa-update-toast').click('later'); await pause(80);
  assert.deepEqual(await shown(), ['pwa-push-prompt']);
  await inside(tab, 'pwa-push-prompt').click('later'); await pause(80);
  assert.deepEqual(await shown(), ['pwa-push-prompt'].filter(() => true), 'a preview state stays');
  await tab.run('document.querySelector("pwa-push-prompt").remove(); localStorage.clear()'); await pause(80);
  assert.deepEqual(await shown(), ['pwa-install-prompt']);
  await done(tab);
});

test('offline bar: offline, back online, then quiet', async () => {
  const tab = await open('<pwa-offline-bar></pwa-offline-bar>'); const part = inside(tab, 'pwa-offline-bar');
  assert.equal(await part.text(), '');
  const net = (offline) => tab.call('Network.emulateNetworkConditions', { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await tab.call('Network.enable'); await net(true);
  await until(async () => await part.text() === 'You are offline', 'the bar');
  await net(false); await until(async () => await part.text() === 'Back online', 'the good news');
  await pause(3200); assert.equal(await part.text(), '');
  assert.deepEqual(await seen(tab), ['offline', 'online']);
  await done(tab);
});

test('offline bar: notices Wi-Fi without internet and tries again', async () => {
  let broken = true;
  pages['/ping'] = (request) => { if (broken) { request.socket.destroy(); return { body: '' }; } return { body: '', status: 204 }; };
  const tab = await open('<pwa-offline-bar check-url="/ping"></pwa-offline-bar>'); const part = inside(tab, 'pwa-offline-bar');
  await until(() => part.has('.bar'), 'the bar'); assert.match(await part.text(), /You are offline ?Try Again/);
  broken = false; await part.click('retry');
  await until(async () => await part.text() === 'Back online', 'it works again');
  await done(tab);
});

test('notifications: asks in its own words, remembers "Not Now", offers topics', async () => {
  const tab = await open('<pwa-push-prompt public-key="x" topics="a:Orders, b:News"></pwa-push-prompt>', { path: '/push' }); const part = inside(tab, 'pwa-push-prompt');
  await until(() => part.has('fieldset'), 'the question'); assert.equal(await tab.run('Notification.permission'), 'default');
  await part.click('later'); await pause(60); assert.equal(await part.text(), '');
  await tab.goto(`${site.url}/push`); await pause(200); assert.equal(await part.text(), '');
  await tab.run('localStorage.clear()'); await done(tab);
});

test('notifications on iPhone: install first, blocked: explained', async () => {
  let tab = await open('<pwa-push-prompt></pwa-push-prompt>', { before: `${IPHONE} delete window.PushManager;` });
  await until(async () => /Install the App First/.test(await inside(tab, 'pwa-push-prompt').text()), 'the explanation');
  assert.equal(await tab.run('Boolean(document.querySelector("pwa-push-prompt").shadowRoot.querySelector("pwa-install-button").shadowRoot.querySelector("button"))'), true);
  await done(tab);
  tab = await open('<pwa-push-prompt settings></pwa-push-prompt>', { before: 'Object.defineProperty(Notification, "permission", { get: () => "denied" });' });
  await until(async () => /Blocked/.test(await inside(tab, 'pwa-push-prompt').text()), 'the explanation'); await done(tab);
});

test('share: the device window, or the link is copied', async () => {
  let tab = await open('<pwa-share-button url="/x" heading="T"></pwa-share-button>', { before: 'Navigator.prototype.share = async (d) => { window.shared = d; };' });
  await inside(tab, 'pwa-share-button').click('share'); await pause(60);
  assert.deepEqual(await tab.run('shared'), { title: 'T', url: `${site.url}/x` }); await done(tab);
  tab = await open('<pwa-share-button></pwa-share-button>', { before: 'Object.defineProperty(Navigator.prototype, "share", { value: undefined }); Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.copied = t; } } });' });
  await inside(tab, 'pwa-share-button').click('share'); await pause(60);
  assert.match(await tab.run('copied'), /\/t\d+$/); assert.match(await inside(tab, 'pwa-share-button').text(), /Link copied/); await done(tab);
});

test('tab bar: marks the page, badges, space for messages, away on wide screens', async () => {
  const menu = '<style>a{color:red}</style><pwa-tab-bar><a href="/">Home</a><a href="/orders" data-badge="3">Orders</a></pwa-tab-bar>';
  let tab = await open(menu, { path: '/orders/12', size: { width: 390, height: 800 } });
  assert.deepEqual(await tab.run('[...document.querySelectorAll("a")].map((a) => a.getAttribute("aria-current"))'), [null, 'page']);
  assert.equal(await tab.run('getComputedStyle(document.querySelectorAll("a")[1], "::after").content'), '"3"');
  assert.notEqual(await tab.run('getComputedStyle(document.querySelector("a")).color'), 'rgb(255, 0, 0)', 'the link color of the page does not win');
  assert.match(await tab.run('document.documentElement.style.getPropertyValue("--pwa-tab-bar-height")'), /^[56]\dpx$/);
  await done(tab);
  tab = await open(menu, { size: { width: 1200, height: 800 } });
  assert.equal(await tab.run('document.querySelector("pwa-tab-bar").shadowRoot.querySelector("nav").offsetHeight'), 0); await done(tab);
});

test('app bar: Back goes back, or home, or where you say', async () => {
  const tab = await open('<pwa-app-bar heading="Two" back="always"></pwa-app-bar>', { path: '/two' });
  await tab.run('history.pushState({}, "", "/three")'); await inside(tab, 'pwa-app-bar').click('back');
  await until(() => tab.run('location.pathname === "/two"'), 'the earlier page');
  await tab.run('addEventListener("pwa-back", (e) => e.preventDefault()); history.pushState({}, "", "/three")'); await inside(tab, 'pwa-app-bar').click('back'); await pause(120);
  assert.equal(await tab.run('location.pathname'), '/three');
  await done(tab);
  const auto = await open('<pwa-app-bar heading="Tab"></pwa-app-bar>'); assert.equal(await inside(auto, 'pwa-app-bar').has('button'), false, 'the browser has its own'); await done(auto);
});

test('sheet: opens, keeps the page behind it, closes by button, click outside and pull', async () => {
  const tab = await open('<pwa-sheet heading="Filter"><button data-close>Done</button></pwa-sheet>', { size: { width: 390, height: 800 } }); const part = inside(tab, 'pwa-sheet');
  const show = async () => { await tab.run('document.querySelector("pwa-sheet").show()'); await until(() => part.has('dialog:modal'), 'open'); await pause(400); };
  const shut = (how) => until(() => tab.run('!document.querySelector("pwa-sheet").hasAttribute("open")'), how);
  const mouse = (type, x, y) => tab.call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
  await show(); assert.equal(await tab.run('document.querySelector("pwa-sheet").shadowRoot.querySelector("dialog").getAttribute("aria-label")'), 'Filter');
  await tab.run('document.querySelector("[data-close]").click()'); await shut('your button');
  await show(); await mouse('mousePressed', 200, 60); await mouse('mouseReleased', 200, 60); await shut('a click outside');
  await show();
  const top = await tab.run('document.querySelector("pwa-sheet").shadowRoot.querySelector(".grip").getBoundingClientRect().top + 10');
  await mouse('mousePressed', 195, top); for (let y = 0; y <= 80; y += 20) await tab.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 195, y: Math.min(790, top + y), button: 'left', buttons: 1 });
  const moved = Math.min(790, top + 120); await tab.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 195, y: moved, button: 'left', buttons: 1 }); await mouse('mouseReleased', 195, moved); await shut('a pull down');
  await done(tab);
});

test('toasts: three at most, actions run, words are never read as HTML', async () => {
  const tab = await open('<script type="module">import { toast } from "/dist/pwa-ui.min.js"; window.toast = toast;</script>'); const part = () => inside(tab, 'pwa-toaster');
  await tab.run('window.off = toast("<img src=x onerror=failed.push(1)>", { duration: 0 }); 1'); await pause(100);
  assert.equal(await part().has('img'), false); await tab.run('off()');
  await tab.run('for (const n of [1, 2, 3, 4]) toast("No " + n); 1'); await pause(60);
  assert.equal(await part().text(), 'No 2No 3No 4');
  await tab.run('toast("Deleted", { action: { label: "Undo", run: () => { window.undone = true; } } }); 1'); await pause(60);
  await tab.run('document.querySelector("pwa-toaster").shadowRoot.querySelector(".do").click()'); assert.equal(await tab.run('undone'), true);
  await tab.run('toast("Short", { duration: 50 }); 1'); await pause(200); assert.doesNotMatch(await part().text(), /Short/);
  await done(tab);
});

test('pull to refresh: a pull runs your loading, a small one does nothing', async () => {
  const tab = await open('<div style="height:2000px">Page</div><pwa-pull-refresh always></pwa-pull-refresh>', { size: { width: 390, height: 800 } });
  await tab.call('Emulation.setTouchEmulationEnabled', { enabled: true });
  await tab.run('addEventListener("pwa-refresh", (e) => e.detail.until(new Promise((r) => { window.finish = r; }))); 1');
  const touch = (type, y) => tab.call('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 200, y }] });
  const pull = async (to) => { await touch('touchStart', 100); for (let y = 120; y <= to; y += 20) await touch('touchMove', y); await touch('touchEnd', to); await pause(80); };
  await pull(180); assert.deepEqual(await seen(tab), []);
  await pull(340); assert.deepEqual(await seen(tab), ['refresh']);
  assert.equal(await inside(tab, 'pwa-pull-refresh').has('.spin'), true);
  await tab.run('finish()'); await until(async () => !(await inside(tab, 'pwa-pull-refresh').has('.spin')), 'finished');
  await done(tab);
});

test('sync status and storage', async () => {
  const tab = await open('<pwa-sync-status></pwa-sync-status><pwa-storage-meter></pwa-storage-meter><script type="module">import { setSync } from "/dist/pwa-ui.min.js"; window.setSync = setSync;</script>'); const part = inside(tab, 'pwa-sync-status');
  assert.equal(await part.text(), 'All changes saved');
  await tab.run('setSync({ state: "waiting", pending: 1 })'); await pause(40); assert.equal(await part.text(), '1 change waiting');
  await tab.run('setSync({ pending: 5 })'); await pause(40); assert.equal(await part.text(), '5 changes waiting');
  await tab.run('setSync({ state: "failed" })'); await pause(40); await part.click('retry'); assert.deepEqual(await seen(tab), ['sync-retry']);
  assert.match(await inside(tab, 'pwa-storage-meter').text(), /of [\d.,]+ (GB|MB) used/);
  await done(tab);
});

test('theme switch: page, class, memory and all parts follow', async () => {
  const tab = await open('<pwa-theme-switch></pwa-theme-switch><pwa-storage-meter></pwa-storage-meter>', { path: '/theme' }); const part = inside(tab, 'pwa-theme-switch');
  await part.click('dark'); await pause(80);
  assert.deepEqual(await tab.run('[document.documentElement.dataset.theme, document.documentElement.classList.contains("dark"), getComputedStyle(document.documentElement).colorScheme, document.querySelector("pwa-storage-meter").hasAttribute("data-dark")]'), ['dark', true, 'dark', true]);
  await tab.goto(`${site.url}/theme`); await pause(80); assert.equal(await tab.run('document.documentElement.dataset.theme'), 'dark');
  await part.click('system'); assert.equal(await tab.run('localStorage.getItem("pwa-ui:theme")'), null); await done(tab);
});

test('a light page stays light at night, a page for both follows the device', async () => {
  for (const [head, dark] of [['', false], ['<meta name="color-scheme" content="light dark">', true], ['<style>:root{color-scheme:light dark}</style>', true]]) {
    const tab = await open('<pwa-storage-meter></pwa-storage-meter>', { head });
    await tab.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] }); await pause(80);
    assert.equal(await tab.run('document.querySelector("pwa-storage-meter").hasAttribute("data-dark")'), dark, head);
    await done(tab);
  }
});

test('languages: from the page, from the part, and your own words', async () => {
  const tab = await open('<div lang="de-AT"><pwa-share-button></pwa-share-button></div><pwa-sync-status lang="ja"></pwa-sync-status>');
  assert.match(await inside(tab, 'pwa-share-button').text(), /Teilen/); assert.match(await inside(tab, 'pwa-sync-status').text(), /保存/);
  await tab.run('import("/dist/pwa-ui.min.js").then((m) => m.addTexts("de", { share: "Weitersagen" }))'); await pause(60);
  assert.match(await inside(tab, 'pwa-share-button').text(), /Weitersagen/); await done(tab);
});

test('attributes are never read as HTML', async () => {
  const bad = '&quot;&gt;&lt;img src=x onerror=failed.push(1)&gt;';
  const parts = ['install-prompt way="prompt" inline name="X" heading="X" text="X" button="X" icon="X"', 'install-prompt way="prompt" layout="banner" inline name="X"', 'install-button way="ios-safari" label="X"', 'update-toast inline state="ready" heading="X" text="X" notes="X" notes-label="X"', 'push-prompt state="off" heading="X" topics="X:X"', 'share-button label="X" icon-only', 'app-bar inline heading="X"', 'sheet open heading="X"', 'storage-meter heading="X"', 'awake-switch label="X"', 'store-badge href="X" label="X"', 'tab-bar inline label="X"', 'offline-bar inline state="offline" updated="X"'];
  const tab = await open(parts.map((part) => `<pwa-${part.replaceAll('X', bad)}></pwa-${part.split(' ')[0]}>`).join('')); await pause(200);
  assert.equal(await tab.run('[...document.querySelectorAll("*")].filter((e) => e.shadowRoot).flatMap((e) => [...e.shadowRoot.querySelectorAll("img")]).filter((i) => i.getAttribute("src") === "x").length'), 0); await done(tab);
});

test('no attribute has the name of a property, so React and Vue can set them all', async () => {
  const tab = await open('');
  const clash = await tab.run(`${JSON.stringify(JSON.parse(readFileSync(new URL('../src/parts.json', import.meta.url))).map((part) => part.id))}.flatMap((id) => { const e = document.createElement('pwa-' + id); return customElements.get('pwa-' + id).observedAttributes.concat('manual', 'delay', 'only').filter((a) => a in e || a.replace(/-(.)/g, (_, c) => c.toUpperCase()) in e).map((a) => id + ' ' + a); })`);
  assert.deepEqual(clash, []); await done(tab);
});

test('demo page: strict security policy, no errors, buttons have names, big enough to tap, no sideways scrolling', async () => {
  for (const width of [340, 768, 1280]) {
    const tab = await site.browser.page({ width, height: 900 }); const problems = [];
    await tab.call('Log.enable'); await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.failed = []; addEventListener("error", (e) => failed.push(e.message)); addEventListener("securitypolicyviolation", (e) => failed.push(e.violatedDirective + " " + e.sourceFile));' });
    await tab.goto(`${site.url}/demo/`); await pause(500);
    problems.push(...await tab.run('failed'));
    problems.push(...await tab.run(`(() => { const out = []; const roots = [...document.querySelectorAll('*')].filter((e) => e.shadowRoot).map((e) => e.shadowRoot);
      for (const root of roots) for (const b of root.querySelectorAll('button,a,input,select')) { const r = b.getBoundingClientRect(); if (!r.width) continue; const name = b.getAttribute('aria-label') || b.textContent.trim() || b.closest('label')?.textContent; if (!name) out.push('no name in ' + root.host.localName); const h = b.closest('label')?.getBoundingClientRect().height || r.height; if (h < 24) out.push('small: ' + root.host.localName + ' ' + h); }
      if (document.documentElement.scrollWidth > innerWidth) out.push('wider than the screen'); return out; })()`));
    assert.deepEqual(problems, [], String(width)); await tab.close();
  }
});
