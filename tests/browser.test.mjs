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
  await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: `window.seen = []; for (const n of ['install-shown','install-accepted','install-dismissed','closed','opened','offline','online','update-later','push-dismissed','share','back','refresh','sync-retry','theme','awake','phone-shown','draft-restored','draft-removed','row-opened','news-shown','news-seen']) addEventListener('pwa-' + n, (e) => seen.push(n)); window.failed = []; addEventListener('error', (e) => failed.push(e.message)); addEventListener('unhandledrejection', (e) => failed.push(String(e.reason)));` });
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
  await tab.run('localStorage.clear()'); await done(tab);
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

// ---- since version 1.1

const MANIFEST = (more) => JSON.stringify({ name: 'Leafy', short_name: 'Leafy', start_url: '/start', icons: [{ src: '/demo/img/icon-192.png', sizes: '192x192' }], ...more });
const DIRECT = 'window.calls = 0; window.answer = null; Navigator.prototype.install = async () => { window.calls += 1; if (window.answer) throw new DOMException("No", window.answer); return {}; };';

test('install button on computers: there without an offer, stays after a no, then opens the app', async () => {
  pages['/id.webmanifest'] = MANIFEST({ id: '/' }); pages['/noid.webmanifest'] = MANIFEST({});
  const head = '<link rel="manifest" href="/id.webmanifest">';
  let tab = await open('<pwa-install-button></pwa-install-button><pwa-install-prompt></pwa-install-prompt>', { head, before: DIRECT, path: '/direct' }); let part = inside(tab, 'pwa-install-button');
  await until(() => part.has('button'), 'the button');
  assert.equal(await inside(tab, 'pwa-install-prompt').text(), '', 'the app may be there already, so no card by itself');
  await tab.run('answer = "AbortError"'); await part.click('install'); await pause(60);
  assert.equal(await part.text(), 'Install App'); assert.deepEqual(await seen(tab), ['install-dismissed']);
  await tab.run('answer = null'); await part.click('install'); await until(async () => await part.text() === 'Open the App', 'it knows the app'); assert.deepEqual(await seen(tab), ['install-dismissed', 'install-accepted']);
  await tab.goto(`${site.url}/direct`); await until(async () => await part.text() === 'Open the App', 'also after a reload');
  await part.click('install'); await pause(60); assert.equal(await tab.run('calls'), 1); assert.deepEqual(await seen(tab), [], 'opening is no new install');
  await tab.run(OFFER('dismissed')); await pause(60); assert.equal(await part.text(), 'Install App', 'an offer means that it was removed');
  await part.click('install'); await pause(60); assert.equal(await tab.run('prompts'), 1); assert.equal(await tab.run('calls'), 1, 'the offer comes first'); assert.equal(await part.has('button'), true);
  await tab.run('answer = "DataError"'); await part.click('install'); await until(async () => !(await part.has('button')), 'no dead button');
  assert.equal(await tab.run('document.querySelectorAll("pwa-install-prompt").length'), 1); await tab.run('localStorage.clear()'); await done(tab);
  tab = await open('<pwa-install-button></pwa-install-button>', { head: '<link rel="manifest" href="/noid.webmanifest">', before: DIRECT }); part = inside(tab, 'pwa-install-button');
  await pause(200); assert.equal(await part.has('button'), false, 'the browser wants an id'); await done(tab);
});

test('phone link: a code of this page on computers, nothing on phones', async () => {
  let tab = await open('<pwa-phone-link></pwa-phone-link>', { path: '/phone' }); let part = inside(tab, 'pwa-phone-link');
  await part.click('show'); await until(() => part.has('dialog:modal svg[role="img"] path'), 'the code');
  assert.match(await part.text(), /localhost:\d+\/phone/);
  const drawn = () => tab.run('document.querySelector("pwa-phone-link").shadowRoot.querySelector("svg[role=img] path").getAttribute("d")');
  const first = await drawn(); await tab.run('history.pushState({}, "", "/phone/two")'); await until(async () => await drawn() !== first, 'it follows the address');
  await tab.run('Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { window.copied = t; } } })'); await part.click('copy'); await pause(60);
  assert.match(await tab.run('copied'), /\/phone\/two$/); assert.match(await part.text(), /Link copied/);
  await part.click('close'); await until(async () => !(await part.has('dialog')), 'closed'); assert.deepEqual(await seen(tab), ['phone-shown', 'closed']); await done(tab);
  tab = await open('<pwa-phone-link></pwa-phone-link><pwa-phone-link inline always id="b"></pwa-phone-link>', { before: IPHONE }); part = inside(tab, 'pwa-phone-link');
  assert.equal(await part.text(), ''); assert.equal(await inside(tab, '#b').has('svg[role="img"]'), true); await done(tab);
});

const FORM = '<pwa-draft-keeper name="f"><form action="/sent"><input name="mail" value=""><input name="city" value="Rome"><textarea name="text"></textarea><select name="size"><option>S</option><option>M</option></select><input type="checkbox" name="news"><input type="radio" name="way" value="a" checked><input type="radio" name="way" value="b"><input type="password" name="word"><input name="shown_password" type="text"><input name="code" autocomplete="one-time-code"><input name="card" autocomplete="cc-number"><input type="hidden" name="ticket" value="1"><div data-no-draft><input name="diary"></div><button>Send</button></form></pwa-draft-keeper>';
const TYPE = (values) => `(() => { for (const [name, value] of Object.entries(${JSON.stringify(values)})) { const e = [...document.querySelector('form').elements].filter((x) => x.name === name).at(-1); if (typeof value === 'boolean') e.click(); else { e.value = value; e.dispatchEvent(new Event('input', { bubbles: true })); } } })()`;
const VALUES = '(() => { const f = document.querySelector("form"); return [f.mail.value, f.city.value, f.text.value, f.size.value, f.news.checked, f.way.value, f.word.value, f.diary.value]; })()';

test('drafts: back after a reload, never a secret, Start Over and Undo', async () => {
  const tab = await open(FORM, { path: '/draft' }); const part = inside(tab, 'pwa-draft-keeper');
  assert.equal(await part.text(), '');
  await tab.run(TYPE({ mail: 'a@b.c', text: 'Two\nlines', size: 'M', news: true, way: true, word: 'geheim1', shown_password: 'geheim2', code: '123456', card: '4111', diary: 'mine' }));
  await tab.goto(`${site.url}/draft`);                                              // at once: it is kept when the page goes away
  await until(async () => /Your draft is back\. Last change: \d/.test(await part.text()), 'the message');
  const back = ['a@b.c', 'Rome', 'Two\nlines', 'M', true, 'b', '', ''];
  assert.deepEqual(await tab.run(VALUES), back); assert.deepEqual(await seen(tab), ['draft-restored']);
  assert.doesNotMatch(await tab.run('JSON.stringify(localStorage)'), /geheim|123456|4111|mine|ticket|Rome/);
  await part.click('again'); await pause(60); assert.deepEqual(await tab.run(VALUES), ['', 'Rome', '', 'S', false, 'a', '', '']); assert.equal(await tab.run('localStorage.getItem("pwa-ui:draft:f")'), null);
  await part.click('undo'); await pause(60); assert.deepEqual(await tab.run(VALUES), back); assert.notEqual(await tab.run('localStorage.getItem("pwa-ui:draft:f")'), null);
  await part.click('close'); await pause(60); assert.equal(await part.text(), ''); await done(tab);
});

test('drafts: gone when sent, kept when your code says nothing, never over a newer text, old ones deleted', async () => {
  const kept = () => tab.run('localStorage.getItem("pwa-ui:draft:f")'); pages['/sent'] = page('Thank you');
  const tab = await open(FORM, { path: '/draft2' }); const again = async () => { await tab.goto(`${site.url}/draft2`); await pause(120); };
  await tab.run('localStorage.clear()'); await tab.run(TYPE({ mail: 'x', city: 'Oslo' })); await pause(500); assert.match(await kept(), /Oslo/);
  await tab.run('addEventListener("submit", (e) => e.preventDefault(), { once: true }); document.querySelector("form").requestSubmit()'); await pause(80); assert.match(await kept(), /Oslo/, 'only your code knows whether it worked');
  pages['/draft2'] = page(FORM.replace('value="Rome"', 'value="Paris"')); await again();
  assert.deepEqual((await tab.run(VALUES)).slice(0, 2), ['x', 'Paris'], 'the newer text of the server stays');
  await tab.run('document.querySelector("pwa-draft-keeper").clear()'); assert.equal(await kept(), null);
  await tab.run(TYPE({ mail: 'y' })); await pause(500); assert.match(await kept(), /"y"/);
  await tab.run('document.querySelector("form").requestSubmit()'); await until(() => tab.run('location.pathname === "/sent"'), 'it is sent'); assert.equal(await kept(), null);
  await tab.run('localStorage.setItem("pwa-ui:draft:old", JSON.stringify({ time: 1, until: 2, values: {} }))'); await again(); assert.equal(await tab.run('localStorage.getItem("pwa-ui:draft:old")'), null);
  await tab.run(TYPE({ mail: 'z' })); await pause(500); await tab.run('import("/dist/pwa-ui.min.js").then((m) => m.clearDrafts())'); assert.equal(await kept(), null, 'for signing out'); await done(tab);
});

const ROWS = ['a', 'b'].map((id) => `<pwa-swipe-row id="${id}"><button slot="start" data-tone="good" onclick="did.push('done ${id}')">Done</button><a href="#x${id}">Row ${id}</a><button slot="end" onclick="did.push('later ${id}')">Later</button><button slot="end" data-tone="bad" onclick="did.push('delete ${id}')">Delete</button></pwa-swipe-row>`).join('') + '<script>var did = [];</script><div style="height:2000px"></div>';
test('swipe row: finger, one at a time, all the way, right to left, keyboard and mouse', async () => {
  const tab = await open(ROWS, { size: { width: 400, height: 700 } }); await tab.call('Emulation.setTouchEmulationEnabled', { enabled: true });
  const at = (id) => tab.run(`Math.round(new DOMMatrix(getComputedStyle(document.querySelector('#${id}').shadowRoot.querySelector('.front')).transform).e)`);
  const middle = (id) => tab.run(`(() => { const r = document.querySelector('#${id}').getBoundingClientRect(); return r.top + r.height / 2; })()`);
  const pull = async (id, from, to, down = 0) => { const y = await middle(id); const send = (type, x, dy = 0) => tab.call('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + dy }] }); await send('touchStart', from); for (let i = 1; i <= 8; i += 1) { await send('touchMove', from + (to - from) * i / 8, down * i / 8); await pause(16); } await pause(120); await send('touchEnd'); await pause(350); };
  await pull('a', 300, 180); assert.ok(await at('a') < -150, 'open'); assert.deepEqual(await seen(tab), ['row-opened']);
  await pull('b', 80, 160); assert.ok(await at('b') > 70, 'the other side'); assert.equal(await at('a'), 0, 'the first one closed');
  await pull('b', 200, 100); assert.equal(await at('b'), 0, 'pushed back');
  await pull('b', 200, 185); assert.equal(await at('b'), 0, 'a small pull is nothing');
  await pull('a', 360, 40); assert.deepEqual(await tab.run('did'), [], 'without "full" nothing is pressed'); assert.equal(await tab.run('location.hash'), '', 'a pull is no click on the link');
  await tab.run('document.querySelector("#a").hide(); document.querySelector("#a").setAttribute("full", "")'); await pause(300);
  await pull('a', 390, 20); assert.deepEqual(await tab.run('did'), ['delete a']); assert.equal(await at('a'), 0);
  await tab.run('document.querySelector("#b").show("end")'); await pause(300); await tab.run('document.querySelector("#b button[slot=end]").click()'); await pause(350); assert.deepEqual(await tab.run('did'), ['delete a', 'later b']); assert.equal(await at('b'), 0, 'closed after the press');
  await tab.run('document.documentElement.dir = "rtl"'); await pull('a', 100, 220); assert.ok(await at('a') > 150, 'the end is on the left'); await tab.run('document.querySelector("#a").hide(); document.documentElement.dir = ""');
  await pull('a', 200, 192, -160); assert.equal(await at('a'), 0, 'reading on is no pull');
  await tab.call('Emulation.setTouchEmulationEnabled', { enabled: false }); await tab.run('scrollTo(0, 0); document.querySelector("#a a").focus()');
  const key = async (name, code) => { for (const type of ['keyDown', 'keyUp']) await tab.call('Input.dispatchKeyEvent', { type, key: name, code: name, windowsVirtualKeyCode: code }); await pause(320); };
  for (let i = 0; i < 6 && !(await tab.run('document.activeElement.textContent === "Delete"')); i += 1) await key('Tab', 9);
  assert.equal(await tab.run('document.activeElement.textContent'), 'Delete'); assert.ok(await at('a') < -150, 'the keyboard sees the button');
  assert.equal(await tab.run('document.querySelector("#a").scrollLeft'), 0);
  await tab.run('document.activeElement.blur(); document.querySelector("#a").hide()'); await inside(tab, '#a').click('more'); await pause(320); assert.ok(await at('a') < -150, 'the mouse button'); await done(tab);
});

test('what is new: silent for new people, once after an update, up to three versions', async () => {
  const news = (...versions) => JSON.stringify(versions.map((version) => ({ version, date: '2027-01-05', items: [{ icon: 'constructor', title: `New in ${version} <img src=x>`, text: 'Text' }] })));
  pages['/news.json'] = news('1.0'); const tab = await open('<pwa-whats-new src="/news.json"></pwa-whats-new>', { path: '/news' }); const part = inside(tab, 'pwa-whats-new');
  await pause(120); assert.equal(await part.text(), ''); assert.equal(await tab.run('localStorage.getItem("pwa-ui:news")'), '1.0');
  pages['/news.json'] = news('1.4', '1.3', '1.2', '1.1', '1.0'); await tab.goto(`${site.url}/news`); await until(() => part.has('.float'), 'the card');
  assert.match(await part.text(), /What’s New.*updated to version 1\.4/); await part.click('show'); await until(() => part.has('dialog:modal'), 'the window');
  assert.match(await part.text(), /New in 1\.4.*New in 1\.3.*New in 1\.2/); assert.doesNotMatch(await part.text(), /New in 1\.1/); assert.equal(await part.has('li img'), false);
  await part.click('close'); await until(async () => !(await part.has('dialog')), 'closed'); assert.deepEqual(await seen(tab), ['news-shown', 'news-seen', 'news-shown', 'closed']);
  await tab.goto(`${site.url}/news`); await pause(150); assert.equal(await part.text(), '', 'only once');
  await tab.run('document.querySelector("pwa-whats-new").show()'); await pause(80); assert.match(await part.text(), /New in 1\.4/, 'your link in the settings still works');
  pages['/news'] = page('<pwa-whats-new version="1.5" layout="window"><p>Your own words</p></pwa-whats-new>'); await tab.goto(`${site.url}/news`); await until(() => part.has('dialog:modal'), 'at once'); assert.equal(await tab.run('document.querySelector("p").offsetHeight > 0'), true);
  assert.equal(await tab.run('localStorage.getItem("pwa-ui:news")'), '1.5'); await tab.run('localStorage.clear()'); await done(tab);
});

test('settings screen: only lines that work, your links, a choice of lines', async () => {
  pages['/id.webmanifest'] = MANIFEST({ id: '/' });
  let tab = await open('<pwa-settings-screen version="2.0"><a href="#a">Account</a></pwa-settings-screen>', { head: '<link rel="manifest" href="/id.webmanifest">', before: 'delete Navigator.prototype.install;' }); let part = inside(tab, 'pwa-settings-screen');
  const lines = () => tab.run('[...document.querySelector("pwa-settings-screen").shadowRoot.querySelectorAll("[data-do]")].map((e) => e.dataset.do)');
  await until(async () => /Leafy ?Version 2\.0/.test(await part.text()) && (await lines()).includes('protect'), 'name and version');
  assert.deepEqual(await lines(), ['phone', 'awake', 'protect', 'share'], 'nothing to install, no notifications, no service worker');
  await tab.run(OFFER('accepted')); await pause(80); assert.equal((await lines())[0], 'install'); await part.click('install'); await pause(80); assert.deepEqual(await seen(tab), ['install-accepted']);
  await part.click('phone'); await until(() => inside(tab, 'pwa-phone-link').has('dialog:modal svg[role="img"]'), 'the code'); assert.match(await inside(tab, 'pwa-phone-link').text(), /localhost:\d+\/start/);
  await inside(tab, 'pwa-phone-link').click('close'); await until(() => tab.run('!document.querySelector("pwa-phone-link")'), 'nothing is left behind');
  await tab.run('document.querySelector("pwa-settings-screen").setAttribute("only", "theme")'); await pause(60); assert.deepEqual(await lines(), []); assert.equal(await part.has('pwa-theme-switch'), true); assert.equal(await part.has('.app'), false);
  await tab.run('localStorage.clear()'); await done(tab);
  tab = await open('<pwa-settings-screen without="phone,storage" public-key="x"></pwa-settings-screen>', { before: IPHONE }); part = inside(tab, 'pwa-settings-screen');
  await until(() => part.has('[data-do="install"]'), 'the install line'); await part.click('install'); await until(() => inside(tab, 'pwa-install-prompt').has('dialog:modal'), 'the steps'); assert.equal(await part.has('[data-do="phone"]'), false); await done(tab);
});

test('attributes are never read as HTML', async () => {
  const bad = '&quot;&gt;&lt;img src=x onerror=failed.push(1)&gt;';
  const parts = ['install-prompt way="prompt" inline name="X" heading="X" text="X" button="X" icon="X"', 'install-prompt way="prompt" layout="banner" inline name="X"', 'install-button way="ios-safari" label="X"', 'update-toast inline state="ready" heading="X" text="X" notes="X" notes-label="X"', 'push-prompt state="off" heading="X" topics="X:X"', 'share-button label="X" icon-only', 'app-bar inline heading="X"', 'sheet open heading="X"', 'storage-meter heading="X"', 'awake-switch label="X"', 'store-badge href="X" label="X"', 'tab-bar inline label="X"', 'offline-bar inline state="offline" updated="X"', 'phone-link inline always heading="X" text="X" url="/X"', 'phone-link always label="X"', 'whats-new inline state="new" version="X" heading="X" button="X"', 'whats-new inline state="new" version="X" text="X"', 'settings-screen state="all" name="X" icon="X" version="X"', 'draft-keeper name="X"', 'swipe-row full="X"'];
  const tab = await open(parts.map((part) => `<pwa-${part.replaceAll('X', bad)}></pwa-${part.split(' ')[0]}>`).join('')); await pause(200);
  assert.equal(await tab.run('[...document.querySelectorAll("*")].filter((e) => e.shadowRoot).flatMap((e) => [...e.shadowRoot.querySelectorAll("img")]).filter((i) => i.getAttribute("src") === "x").length'), 0); await done(tab);
});

test('no attribute has the name of a property, so React and Vue can set them all', async () => {
  const tab = await open('');
  const clash = await tab.run(`${JSON.stringify(JSON.parse(readFileSync(new URL('../src/parts.json', import.meta.url))).map((part) => part.id))}.flatMap((id) => { const e = document.createElement('pwa-' + id); return customElements.get('pwa-' + id).observedAttributes.concat('manual', 'delay', 'only', 'keep-days', 'full').filter((a) => a in e || a.replace(/-(.)/g, (_, c) => c.toUpperCase()) in e).map((a) => id + ' ' + a); })`);
  assert.deepEqual(clash, []); await done(tab);
});

test('demo page: all parts at a glance, and the list knows where you are', async () => {
  const count = JSON.parse(readFileSync(new URL('../src/parts.json', import.meta.url))).length;
  const top = (id) => `Math.round(document.querySelector('#${id}').getBoundingClientRect().top)`; const current = `document.querySelector('#list [aria-current]').textContent`;
  let tab = await site.browser.page({ width: 1280, height: 800 }); await tab.goto(`${site.url}/demo/`); await tab.run('document.documentElement.style.scrollBehavior = "auto"');
  assert.equal(await tab.run('document.querySelectorAll("#list a").length'), count); assert.equal(await tab.run('getComputedStyle(document.querySelector("#here")).display'), 'none');
  await tab.run('document.querySelector(\'#list a[href="#sheet"]\').click()'); await until(async () => await tab.run(current) === 'Sheet', 'it is marked'); assert.ok(Math.abs(await tab.run(top('sheet')) - 90) < 20, 'below the header');
  assert.equal(await tab.run('(() => { const r = document.querySelector("#list").getBoundingClientRect(); return r.top >= 60 && r.bottom <= innerHeight; })()'), true, 'the list stays in view');
  await tab.close();
  tab = await site.browser.page({ width: 390, height: 800 }); await tab.goto(`${site.url}/demo/#swipe-row`); await until(async () => await tab.run('document.querySelector("#here b").textContent') === 'Swipe Row', 'a link to one part'); await tab.run('document.documentElement.style.scrollBehavior = "auto"');
  await tab.run('document.querySelector("#here").click()'); const sheet = inside(tab, '#all-parts'); await until(() => sheet.has('dialog:modal'), 'the list'); assert.equal(await tab.run('document.querySelectorAll("#all-parts a").length'), count);
  await tab.run('document.querySelector(\'#all-parts a[href="#theme-switch"]\').click()'); await until(async () => await tab.run('document.querySelector("#here b").textContent') === 'Theme Switch', 'there');
  const at = await tab.run(top('theme-switch')); assert.ok(at >= 118 && at < 160, `not hidden behind the bar: ${at}`); await tab.close();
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
