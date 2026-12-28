'use client';
/*
 * PWA UI: the shared base. No interface here, only facts about the device and the app.
 * MIT, https://github.com/pwalive/pwa-ui
 */

// ---------------------------------------------------------------- a tiny store

export interface Store<T> {
  get(): T;
  set(next: Partial<T>): void;
  /** Calls you on every change. Returns a function that stops it. */
  subscribe(listener: () => void): () => void;
}

export function createStore<T extends object>(first: T): Store<T> {
  let value = first;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next) {
      if (Object.entries(next).every(([key, item]) => Object.is(value[key as keyof T], item))) return;
      value = { ...value, ...next };
      [...listeners].forEach((listener) => listener());
    },
    subscribe(listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}

export const inBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

/** Storage can be full or blocked. Then the app simply forgets. */
export const memory = {
  read(key: string): string | null { try { return localStorage.getItem(`pwa-ui:${key}`); } catch { return null; } },
  write(key: string, value: string | null) {
    try { if (value === null) localStorage.removeItem(`pwa-ui:${key}`); else localStorage.setItem(`pwa-ui:${key}`, value); } catch { /* fine */ }
  },
  /** "Not now": quiet for some days. */
  snooze(key: string, days: number) { memory.write(`snooze:${key}`, String(Date.now() + days * 864e5)); },
  snoozed: (key: string) => Number(memory.read(`snooze:${key}`) || 0) > Date.now(),
};

// ---------------------------------------------------------------- device

export type Os = 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'chromeos' | 'other';
export type Browser = 'safari' | 'chrome' | 'edge' | 'firefox' | 'samsung' | 'opera' | 'other';
export interface Device {
  os: Os;
  browser: Browser;
  /** The main version number, 0 when unknown. */
  version: number;
  tablet: boolean;
  /** Set inside the browser of another app, for example 'Instagram'. Installing does not work there. */
  inApp: string;
}

const IN_APP: [RegExp, string][] = [[/instagram/i, 'Instagram'], [/FBAN|FBAV|FB_IAB/, 'Facebook'], [/tiktok|musical_ly|bytedance/i, 'TikTok'], [/snapchat/i, 'Snapchat'],
  [/linkedinapp/i, 'LinkedIn'], [/pinterest\//i, 'Pinterest'], [/micromessenger/i, 'WeChat'], [/\bline\//i, 'LINE'], [/twitter/i, 'X']];

/** Reads a user agent text. Without arguments: this browser. */
export function detectDevice(ua = inBrowser ? navigator.userAgent : '', touchPoints = inBrowser ? navigator.maxTouchPoints : 0): Device {
  const iPad = /ipad/i.test(ua) || (/macintosh/i.test(ua) && touchPoints > 1);      // iPadOS calls itself a Mac. A Mac has no touch screen.
  const os: Os = /iphone|ipod/i.test(ua) || iPad ? 'ios' : /android/i.test(ua) ? 'android' : /cros/i.test(ua) ? 'chromeos'
    : /windows/i.test(ua) ? 'windows' : /macintosh|mac os x/i.test(ua) ? 'macos' : /linux|x11/i.test(ua) ? 'linux' : 'other';
  const inApp = IN_APP.find(([test]) => test.test(ua))?.[1] ?? (/; wv\)/.test(ua) ? 'app' : '');
  const names: [Browser, RegExp][] = [['samsung', /SamsungBrowser\/(\d+)/], ['opera', /(?:OPR|OPiOS|OPT)\/(\d+)/], ['edge', /Edg(?:A|iOS)?\/(\d+)/],
    ['firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['chrome', /(?:Chrome|CriOS|Chromium)\/(\d+)/], ['safari', /Version\/(\d+)[\d.]* .*Safari/]];
  for (const [browser, test] of names) {
    const found = ua.match(test);
    if (found) return { os, browser, version: Number(found[1]), tablet: iPad || (os === 'android' && !/mobile/i.test(ua)), inApp };
  }
  return { os, browser: 'other', version: 0, tablet: iPad, inApp };
}

/** True in the app's own window, false in a browser tab. */
export const isInstalledApp = () => inBrowser && ((navigator as { standalone?: boolean }).standalone === true
  || ['standalone', 'minimal-ui', 'fullscreen', 'window-controls-overlay'].some((mode) => matchMedia(`(display-mode: ${mode})`).matches));

// ---------------------------------------------------------------- install

/** The way this browser installs apps. 'prompt' has its own window, the others need a few words of help. */
export type InstallWay = 'prompt' | 'ios-safari' | 'ios-other' | 'mac-safari' | 'android-menu' | 'firefox-windows' | 'open-browser' | 'none';
interface InstallEvent extends Event { prompt(): Promise<unknown>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
export interface InstallState {
  way: InstallWay;
  /** The browser has offered its install window. */
  ready: boolean;
  installed: boolean;
  /** Chrome and Edge from version 158 on computers open their install window at any time, also after a "no". */
  direct: boolean;
  /** It was installed from this browser before. A tab only knows that much: people can remove an app without telling it. */
  known: boolean;
}

/** Which steps fit a device whose browser has not offered its own install window. */
export function manualWay({ os, browser, version, inApp }: Device): InstallWay {
  if (inApp) return 'open-browser';
  if (os === 'ios') return browser === 'safari' ? 'ios-safari' : 'ios-other';
  if (os === 'macos' && browser === 'safari') return version >= 17 ? 'mac-safari' : 'none';
  if (os === 'android' && browser === 'firefox') return 'android-menu';
  if (os === 'windows' && browser === 'firefox') return version >= 143 ? 'firefox-windows' : 'none';
  return 'none';                                                                 // Chrome and Edge send their event when the app can be installed
}

let installEvent: InstallEvent | null = null;
export const installStore = createStore<InstallState>({ way: 'none', ready: false, installed: false, direct: false, known: false });

/**
 * Opens the browser's install window. Call it from a click, with nothing awaited before it.
 * 'unavailable' means: this browser has none, show steps instead.
 */
export async function install(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const event = installEvent;
  const { direct } = installStore.get();
  if (event) {
    installEvent = null;                                                         // each event works once
    installStore.set({ ready: false, way: direct ? 'prompt' : 'none' });
    await event.prompt();
    return (await event.userChoice).outcome;
  }
  if (!direct) return 'unavailable';
  try {
    await (navigator as InstallNavigator).install!();                            // also fine for an app that is there already: the browser offers to open it
    remember(true);
    return 'accepted';
  } catch (error) {
    if ((error as Error).name === 'AbortError') return 'dismissed';
    console.warn('PWA UI: the browser refused to open its install window.', error);
    installStore.set({ direct: false, way: 'none' });                            // no dead button
    return 'unavailable';
  }
}

interface InstallNavigator { install?: () => Promise<unknown> }
/**
 * Turns on `navigator.install()`, where the browser has it. The browser wants an `id` in the manifest for this,
 * so readManifest() calls it when it finds one. Without the parts: call it yourself.
 */
export function allowDirectInstall() {
  if (!inBrowser || typeof (navigator as InstallNavigator).install !== 'function' || window !== window.top || !isSecureContext) return;
  const { installed, way } = installStore.get();
  if (!installed) installStore.set({ direct: true, way: way === 'none' ? 'prompt' : way });
}
function remember(known: boolean) {
  if (known === installStore.get().known) return;
  memory.write('installed', known ? '1' : null);
  installStore.set({ known });
}

let ownOffer = false;
/** From now on your page offers the install, so the browser's own small bar stays away. The install parts call this. */
export function offerInstallMyself() { ownOffer = true; }

function takeInstallEvent(event: Event) {
  if (ownOffer) event.preventDefault();
  installEvent = event as InstallEvent;
  remember(false);                                                               // the browser only offers what is not installed
  installStore.set({ ready: true, way: 'prompt' });
}

// ---------------------------------------------------------------- network

export interface NetworkState { online: boolean; /** Time of the last change, 0 before the first. */ changed: number }
export const networkStore = createStore<NetworkState>({ online: true, changed: 0 });

/** `navigator.onLine` is also true in a Wi-Fi without internet. This asks a real address. */
export async function checkConnection(url: string): Promise<boolean> {
  try {
    await fetch(url, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(8000) });
    setOnline(true);
    return true;
  } catch { setOnline(false); return false; }
}
function setOnline(online: boolean) { if (online !== networkStore.get().online) networkStore.set({ online, changed: Date.now() }); }

// ---------------------------------------------------------------- updates

export interface UpdateState {
  /** 'ready': a new version waits. 'reload': another tab already started it. */
  state: 'none' | 'ready' | 'working' | 'reload';
}
export const updateStore = createStore<UpdateState>({ state: 'none' });
const watched = new WeakSet<ServiceWorkerRegistration>();
let waiting: ServiceWorker | null = null;
let pressed = false;
let updateMessage: unknown = { type: 'SKIP_WAITING' };

/**
 * Watches a service worker for new versions. Finds the page's own worker when you pass none.
 * The worker must wait, and start on a message: `if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()`.
 */
export async function watchUpdates(registration?: ServiceWorkerRegistration | null, { message, checkEvery = 36e5 }: { message?: unknown; checkEvery?: number } = {}) {
  if (!inBrowser || !('serviceWorker' in navigator)) return;
  if (message !== undefined) updateMessage = message;
  const found = registration ?? await navigator.serviceWorker.ready;
  if (watched.has(found)) return;
  watched.add(found);
  const offer = (worker: ServiceWorker) => {
    if (!navigator.serviceWorker.controller) return;                             // the very first install is no update
    waiting = worker;
    updateStore.set({ state: 'ready' });
  };
  const watch = (worker: ServiceWorker | null) => worker?.addEventListener('statechange', () => { if (worker.state === 'installed') offer(worker); });
  if (found.waiting) offer(found.waiting);
  watch(found.installing);
  found.addEventListener('updatefound', () => watch(found.installing));
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (pressed) location.reload();
    else if (hadController) updateStore.set({ state: 'reload' });                // another tab said yes: do not reload over somebody's work
    hadController = true;
  });
  // An installed app can stay open for days without loading a page.
  let last = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < checkEvery) return;
    last = Date.now();
    found.update().catch(() => {});
  });
}

/** Starts the waiting version and reloads this page. */
export function applyUpdate() {
  if (updateStore.get().state === 'reload' || !waiting) { location.reload(); return; }
  pressed = true;
  updateStore.set({ state: 'working' });
  waiting.postMessage(updateMessage);
}

/** Asks your server for a new version now. 'ready': one waits, and updateStore knows. 'none': the page has no service worker. */
export async function checkForUpdate(): Promise<'ready' | 'current' | 'failed' | 'none'> {
  const found = inBrowser && 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
  if (!found) return 'none';
  void watchUpdates(found);
  try { await found.update(); } catch { return 'failed'; }
  const worker = found.installing;
  if (worker) await new Promise<void>((done) => { worker.addEventListener('statechange', () => { if (worker.state !== 'installing') setTimeout(done); }); });
  return found.waiting || updateStore.get().state !== 'none' ? 'ready' : 'current';
}

// ---------------------------------------------------------------- notifications

export type PushStatus = 'unknown' | 'off' | 'on' | 'blocked' | 'install-first' | 'unsupported';
export const pushStore = createStore<{ status: PushStatus }>({ status: 'unknown' });
const toBytes = (key: string) => Uint8Array.from(atob((key + '='.repeat((4 - (key.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (letter) => letter.charCodeAt(0));

export async function refreshPush(): Promise<PushStatus> {
  let status: PushStatus;
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    status = detectDevice().os === 'ios' && !isInstalledApp() ? 'install-first' : 'unsupported';
  } else if (Notification.permission === 'denied') status = 'blocked';
  else {
    const registration = await navigator.serviceWorker.getRegistration();
    status = Notification.permission === 'granted' && registration && await registration.pushManager.getSubscription() ? 'on' : 'off';
  }
  pushStore.set({ status });
  return status;
}

export interface PushOptions {
  /** The public VAPID key. */
  key: string;
  /** Your address that saves subscriptions. It gets `{ subscription, topics }` as JSON. */
  save?: string;
  topics?: string[];
}

/** Asks for permission and subscribes. Call it from a click. */
export async function turnOnPush({ key, save, topics = [] }: PushOptions): Promise<{ status: PushStatus; subscription?: PushSubscription }> {
  if (await Notification.requestPermission() !== 'granted') return { status: await refreshPush() };
  const registration = await navigator.serviceWorker.ready;
  const wanted = toBytes(key);
  let old = await registration.pushManager.getSubscription();
  const used = old?.options.applicationServerKey;
  if (old && used && String(new Uint8Array(used)) !== String(wanted)) { await old.unsubscribe(); old = null; }       // made with another key: useless
  const subscription = old ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: wanted });
  if (save) {
    const answer = await fetch(save, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subscription, topics }) }).catch(() => null);
    if (!answer?.ok) { if (!old) await subscription.unsubscribe(); await refreshPush(); throw new Error(`The subscription was not saved (${answer ? answer.status : 'no answer'}).`); }
  }
  pushStore.set({ status: 'on' });
  return { status: 'on', subscription };
}

/** Also call this when a person signs out, or the next one on this device gets their messages. */
export async function turnOffPush({ save }: { save?: string } = {}): Promise<PushStatus> {
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    if (save) await fetch(save, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: subscription.endpoint }) }).catch(() => {});
    await subscription.unsubscribe();
  }
  return refreshPush();
}

// ---------------------------------------------------------------- small helpers

/** Opens the share window, or copies the link where there is none. */
export async function share(data: { title?: string; text?: string; url?: string } = {}): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const url = new URL(data.url || location.href, location.href).href;
  if (navigator.share) {
    try { await navigator.share({ ...data, url }); return 'shared'; } catch (error) { if ((error as Error).name === 'AbortError') return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'failed'; }
}

/** The number on the app icon. 0 removes it. */
export async function setAppBadge(count: number): Promise<boolean> {
  if (!inBrowser || !('setAppBadge' in navigator)) return false;
  try { await (count > 0 ? navigator.setAppBadge(count) : navigator.clearAppBadge()); return true; } catch { return false; }
}

export const awakeStore = createStore({ on: false, supported: inBrowser && 'wakeLock' in navigator });
let lock: WakeLockSentinel | null = null;
async function takeLock() {
  try { lock = await navigator.wakeLock.request('screen'); return true; } catch { return false; }                    // low battery, for example
}
/** Keeps the screen on, also after the person comes back to the page. */
export async function keepAwake(on: boolean): Promise<boolean> {
  if (!awakeStore.get().supported) return false;
  if (on) awakeStore.set({ on: await takeLock() });
  else { awakeStore.set({ on: false }); await lock?.release(); lock = null; }
  return awakeStore.get().on;
}

export type Theme = 'system' | 'light' | 'dark';
export const themeStore = createStore<{ theme: Theme }>({ theme: 'system' });
let ownTheme = false;
/** Sets `data-theme`, the class `dark` and `color-scheme` on the page, and remembers the choice. */
export function setTheme(theme: Theme, save = true) {
  ownTheme = true;
  if (save) memory.write('theme', theme === 'system' ? null : theme);
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? 'dark' : 'light';
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  themeStore.set({ theme });
}

export interface StorageState { used: number; quota: number; /** The browser will not clear it by itself. */ safe: boolean }
export async function readStorage(): Promise<StorageState | null> {
  if (!inBrowser || !navigator.storage?.estimate) return null;
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  return { used: usage, quota, safe: await navigator.storage.persisted?.() ?? false };
}

export interface SyncState { state: 'saved' | 'saving' | 'waiting' | 'failed'; /** Changes that are not on the server yet. */ pending: number }
export const syncStore = createStore<SyncState>({ state: 'saved', pending: 0 });
export const setSync = syncStore.set;

// ---------------------------------------------------------------- start: once, as early as possible

declare global { interface Window { /** Set by the one-line helper in the <head>, for apps that load this file late. */ pwaInstallEvent?: Event } }

if (inBrowser) {
  networkStore.set({ online: navigator.onLine });
  addEventListener('online', () => setOnline(true));
  addEventListener('offline', () => setOnline(false));
  installStore.set({ installed: isInstalledApp(), way: isInstalledApp() ? 'none' : manualWay(detectDevice()), known: memory.read('installed') === '1' });
  if (window.pwaInstallEvent) takeInstallEvent(window.pwaInstallEvent);
  addEventListener('beforeinstallprompt', takeInstallEvent);
  addEventListener('appinstalled', () => { installEvent = null; remember(true); installStore.set({ installed: true, ready: false, direct: false, way: 'none' }); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && awakeStore.get().on) void takeLock(); });
  const saved = memory.read('theme');
  if (saved === 'light' || saved === 'dark') setTheme(saved, false);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (themeStore.get().theme === 'system' && ownTheme) setTheme('system', false); });
}
