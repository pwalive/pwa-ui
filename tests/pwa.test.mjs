// The parts together with a real service worker, and inside a real React app.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { site as makeSite } from '../scripts/site.mjs';
import { inside, page, pause, start, until } from './help.mjs';

let site;
const pages = {};
const worker = (version) => `const V = ${version}; addEventListener('install', () => { if (V === 1) skipWaiting(); }); addEventListener('activate', (e) => e.waitUntil(clients.claim())); addEventListener('message', (e) => { if (e.data?.type === 'SKIP_WAITING') skipWaiting(); if (e.data === 'version') e.ports[0].postMessage(V); }); addEventListener('fetch', () => {});`;
before(async () => { site = await start(pages); });
after(() => site.stop());
const version = (tab) => tab.run(`new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = (e) => ok(e.data); navigator.serviceWorker.controller.postMessage('version', [c.port2]); })`);

test('update: silent on the first visit, waits for a yes, reloads only the window that said it', async () => {
  pages['/sw.js'] = worker(1);
  pages['/app'] = page('<pwa-update-toast></pwa-update-toast><script>navigator.serviceWorker.register("/sw.js"); window.mark = 1;</script>');
  const [one, two] = [await site.browser.page(), await site.browser.page()];
  for (const tab of [one, two]) { await tab.goto(`${site.url}/app`); await until(() => tab.run('Boolean(navigator.serviceWorker.controller)'), 'the worker'); await pause(150); }
  assert.equal(await inside(one, 'pwa-update-toast').text(), '', 'the first install is no update');
  pages['/sw.js'] = worker(2);
  await one.run('navigator.serviceWorker.getRegistration().then((r) => r.update()).then(() => 1)');
  for (const tab of [one, two]) await until(async () => /New Version Available/.test(await inside(tab, 'pwa-update-toast').text()), 'the message');
  assert.equal(await version(one), 1, 'nothing changes before the yes');
  await one.run('window.mark = "old"'); await two.run('window.mark = "draft"');
  await inside(one, 'pwa-update-toast').click('start');
  await until(() => one.run('window.mark === 1'), 'the first window reloads'); assert.equal(await version(one), 2);
  await until(async () => /The App Was Updated/.test(await inside(two, 'pwa-update-toast').text()), 'the other window is told');
  assert.equal(await two.run('window.mark'), 'draft', 'unsaved work in the other window survives');
  await inside(two, 'pwa-update-toast').click('start'); await until(() => two.run('window.mark === 1'), 'it reloads after its own yes');
  await one.close(); await two.close();
});

test('update: preventDefault() gives time to save first', async () => {
  pages['/sw2.js'] = worker(1);
  pages['/save/'] = page('<pwa-update-toast></pwa-update-toast><script>navigator.serviceWorker.register("/sw2.js", { scope: "/save/" }); addEventListener("pwa-update-accepted", (e) => { e.preventDefault(); window.asked = true; });</script>');
  const tab = await site.browser.page(); await tab.goto(`${site.url}/save/`); await until(() => tab.run('Boolean(navigator.serviceWorker.controller)'), 'the worker'); await pause(200);
  pages['/sw2.js'] = worker(2);
  await tab.run('navigator.serviceWorker.getRegistration("/save/").then((r) => r.update()).then(() => 1)');
  await until(() => inside(tab, 'pwa-update-toast').has('.box'), 'the message'); await inside(tab, 'pwa-update-toast').click('start'); await pause(300);
  assert.equal(await tab.run('asked'), true); assert.equal(await version(tab), 1); await tab.close();
});

test('settings: looks for a new version and starts it', async () => {
  pages['/set.js'] = worker(1);
  pages['/set/'] = page('<pwa-settings-screen only="update"></pwa-settings-screen><script>navigator.serviceWorker.register("/set.js", { scope: "/set/" }); window.mark = 1;</script>');
  const tab = await site.browser.page(); await tab.goto(`${site.url}/set/`); const ready = () => until(() => tab.run('/set\\.js$/.test(navigator.serviceWorker.controller?.scriptURL)'), 'its own worker'); await ready(); await tab.goto(`${site.url}/set/`); await ready(); const part = inside(tab, 'pwa-settings-screen');
  await until(() => part.has('[data-do="update"]'), 'the line'); await part.click('update'); await until(async () => /You have the newest version/.test(await part.text()), 'nothing new');
  pages['/set.js'] = worker(2); await part.click('update'); await until(() => part.has('[data-do="restart"]'), 'a new version waits'); assert.equal(await version(tab), 1);
  await tab.run('window.mark = "old"'); await part.click('restart'); await until(() => tab.run('window.mark === 1'), 'it starts again'); assert.equal(await version(tab), 2); await tab.close();
});

test('notifications: permission, subscription with topics, your server, and off again', async () => {
  const calls = []; const read = async (request) => { let body = ''; for await (const part of request) body += part; return body; };
  let answer = 201;
  pages['/subs'] = async (request) => { calls.push([request.method, JSON.parse(await read(request))]); return { status: answer, body: '' }; };
  pages['/push/sw.js'] = worker(1);
  pages['/push/'] = page('<pwa-push-prompt settings public-key="BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U" save="/subs" topics="a:Orders,b:News"></pwa-push-prompt><script>navigator.serviceWorker.register("/push/sw.js")</script>');
  const tab = await site.browser.page();
  // Headless Chrome reaches no push service, so only that last step is replaced.
  await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: `let sub = null; const make = (o) => ({ endpoint: 'https://push.example/1', options: { applicationServerKey: o.applicationServerKey.buffer }, toJSON() { return { endpoint: this.endpoint }; }, async unsubscribe() { sub = null; return true; } });
    PushManager.prototype.getSubscription = async () => sub; PushManager.prototype.subscribe = async (o) => (sub = make(o)); let p = 'default'; Object.defineProperty(Notification, 'permission', { get: () => p }); Notification.requestPermission = async () => (p = 'granted');` });
  await tab.goto(`${site.url}/push/`); const part = inside(tab, 'pwa-push-prompt');
  await until(() => part.has('fieldset'), 'the question');
  await tab.run('document.querySelector("pwa-push-prompt").shadowRoot.querySelectorAll("input")[1].click()');
  answer = 500; await part.click('on'); await until(async () => /did not work/.test(await part.text()), 'an error is said');
  assert.equal(await tab.run('document.querySelector("pwa-push-prompt").shadowRoot.querySelectorAll("input")[1].checked'), false, 'the choice is kept');
  answer = 201; await part.click('on'); await until(async () => /Notifications Are On/.test(await part.text()), 'on');
  assert.deepEqual(calls.at(-1), ['POST', { subscription: { endpoint: 'https://push.example/1' }, topics: ['a'] }]);
  await part.click('off'); await until(async () => /Turn On Notifications/.test(await part.text()), 'off'); assert.deepEqual(calls.at(-1), ['DELETE', { endpoint: 'https://push.example/1' }]);
  await tab.close();
});

test('React: hydrates without warnings, sends events, hooks follow, controlled sheet', async () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const code = `
    import { useState } from 'react'; import { hydrateRoot } from 'react-dom/client'; import { renderToString } from 'react-dom/server';
    import { DraftKeeper, InstallPrompt, OfflineBar, SettingsScreen, Sheet, SwipeRow, SyncStatus, TabBar, ThemeSwitch, useInstall, useOnline, useSync, toast } from './dist/react/index.js';
    const warnings = window.warnings = []; console.error = (...a) => warnings.push(a.map(String).join(' '));
    function App() {
      const [open, setOpen] = useState(false); const [log, setLog] = useState('none'); const online = useOnline(); const { ready } = useInstall(); const { pending, setSync } = useSync(); const [words, setWords] = useState('');
      return <main><InstallPrompt name="React App" className="here" onInstallShown={() => setLog('shown')} onInstallDismissed={() => setLog('dismissed ' + open)} />
        <DraftKeeper name="react"><form><input name="words" value={words} onChange={(e) => setWords(e.target.value)} /><input type="checkbox" name="box" /></form></DraftKeeper><i>{words}</i>
        <SwipeRow full>Row<button slot="end">Delete</button></SwipeRow><SettingsScreen only="app,share" name="R"><a href="/">Me</a></SettingsScreen>
        <OfflineBar /><ThemeSwitch iconsOnly /><SyncStatus /><TabBar maxWidth={0}><a href="/">Home</a></TabBar>
        <button id="open" onClick={() => setOpen(true)}>Open</button><Sheet open={open} heading="Hi" onClosed={() => setOpen(false)}>Inside</Sheet>
        <button id="sync" onClick={() => setSync({ state: 'waiting', pending: pending + 1 })} /><output>{[log, online, ready, pending, open].join(' ')}</output></main>;
    }
    document.body.innerHTML = '<div id="root">' + renderToString(<App />) + '</div>'; hydrateRoot(document.getElementById('root'), <App />, { onRecoverableError: (e) => warnings.push(String(e)) }); window.toast = toast;`;
  const made = await build({ stdin: { contents: code, resolveDir: root, loader: 'jsx' }, bundle: true, write: false, format: 'iife', jsx: 'automatic', platform: 'browser', define: { 'process.env.NODE_ENV': '"development"' } });
  pages['/react.js'] = made.outputFiles[0].text; pages['/react'] = '<!doctype html><html lang="en"><meta charset="utf-8"><body><script src="/react.js"></script></body></html>';
  const tab = await site.browser.page(); await tab.goto(`${site.url}/react`); await pause(300);
  const out = () => tab.run('document.querySelector("output").textContent');
  assert.equal(await out(), 'none true false 0 false');
  await tab.run(`(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); dispatchEvent(e); })()`);
  await until(async () => await out() === 'shown true true 0 false', 'the offer and the hook');
  assert.equal(await tab.run('document.querySelector("pwa-install-prompt").className'), 'here');
  await tab.run('document.querySelector("#open").click()'); await until(() => inside(tab, 'pwa-sheet').has('dialog:modal'), 'the sheet');
  await inside(tab, 'pwa-sheet').click('close'); await until(async () => /false$/.test(await out()), 'React knows that it is closed');
  await tab.run('document.querySelector("#open").click()'); await until(() => inside(tab, 'pwa-sheet').has('dialog:modal'), 'the sheet, a second time'); await inside(tab, 'pwa-sheet').click('close'); await until(async () => /false$/.test(await out()), 'closed again');
  await inside(tab, 'pwa-install-prompt').click('later'); await until(async () => /^dismissed false/.test(await out()), 'the newest handler runs');
  await tab.run('document.querySelector("#sync").click()'); await until(async () => /1 change waiting/.test(await inside(tab, 'pwa-sync-status').text()), 'one store for hook and part');
  await tab.run(`(() => { const i = document.querySelector('[name=words]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'My words'); i.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[name=box]').click(); })()`); await pause(60);
  assert.equal(await tab.run('document.querySelector("i").textContent'), 'My words'); assert.deepEqual(await tab.run('warnings'), []);
  await tab.goto(`${site.url}/react`); await until(() => tab.run('document.querySelector("i").textContent === "My words"'), 'the draft reaches the state of React'); assert.equal(await tab.run('document.querySelector("[name=box]").checked'), true);
  assert.deepEqual(await tab.run('warnings'), []);
  await tab.close();
});

for (const folder of ['demo', 'site']) test(`the ${folder} can be installed and opens without a connection`, async () => {
  if (folder === 'site') makeSite();
  const tab = await site.browser.page(); await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.failed = []; addEventListener("error", (e) => failed.push(e.message)); addEventListener("securitypolicyviolation", (e) => failed.push(e.violatedDirective));' });
  await tab.goto(`${site.url}/${folder}/`); await until(() => tab.run('Boolean(navigator.serviceWorker.controller)'), 'the worker');
  const { installabilityErrors } = await tab.call('Page.getInstallabilityErrors'); assert.deepEqual(installabilityErrors, []);
  await tab.call('Network.enable'); await tab.call('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await tab.goto(`${site.url}/${folder}/`); await until(() => tab.run('document.querySelectorAll(".part").length === 21'), 'the page'); assert.deepEqual(await tab.run('failed'), []); await tab.close();
});
