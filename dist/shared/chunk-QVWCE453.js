/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */

// src/core.ts
function createStore(first) {
  let value = first;
  const listeners = /* @__PURE__ */ new Set();
  return {
    get: () => value,
    set(next) {
      if (Object.entries(next).every(([key, item]) => Object.is(value[key], item))) return;
      value = { ...value, ...next };
      [...listeners].forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }
  };
}
var inBrowser = typeof window !== "undefined" && typeof document !== "undefined";
var memory = {
  read(key) {
    try {
      return localStorage.getItem(`pwa-ui:${key}`);
    } catch {
      return null;
    }
  },
  write(key, value) {
    try {
      if (value === null) localStorage.removeItem(`pwa-ui:${key}`);
      else localStorage.setItem(`pwa-ui:${key}`, value);
    } catch {
    }
  },
  /** "Not now": quiet for some days. */
  snooze(key, days) {
    memory.write(`snooze:${key}`, String(Date.now() + days * 864e5));
  },
  snoozed: (key) => Number(memory.read(`snooze:${key}`) || 0) > Date.now()
};
var IN_APP = [
  [/instagram/i, "Instagram"],
  [/FBAN|FBAV|FB_IAB/, "Facebook"],
  [/tiktok|musical_ly|bytedance/i, "TikTok"],
  [/snapchat/i, "Snapchat"],
  [/linkedinapp/i, "LinkedIn"],
  [/pinterest\//i, "Pinterest"],
  [/micromessenger/i, "WeChat"],
  [/\bline\//i, "LINE"],
  [/twitter/i, "X"]
];
function detectDevice(ua = inBrowser ? navigator.userAgent : "", touchPoints = inBrowser ? navigator.maxTouchPoints : 0) {
  const iPad = /ipad/i.test(ua) || /macintosh/i.test(ua) && touchPoints > 1;
  const os = /iphone|ipod/i.test(ua) || iPad ? "ios" : /android/i.test(ua) ? "android" : /cros/i.test(ua) ? "chromeos" : /windows/i.test(ua) ? "windows" : /macintosh|mac os x/i.test(ua) ? "macos" : /linux|x11/i.test(ua) ? "linux" : "other";
  const inApp = IN_APP.find(([test]) => test.test(ua))?.[1] ?? (/; wv\)/.test(ua) ? "app" : "");
  const names = [
    ["samsung", /SamsungBrowser\/(\d+)/],
    ["opera", /(?:OPR|OPiOS|OPT)\/(\d+)/],
    ["edge", /Edg(?:A|iOS)?\/(\d+)/],
    ["firefox", /(?:Firefox|FxiOS)\/(\d+)/],
    ["chrome", /(?:Chrome|CriOS|Chromium)\/(\d+)/],
    ["safari", /Version\/(\d+)[\d.]* .*Safari/]
  ];
  for (const [browser, test] of names) {
    const found = ua.match(test);
    if (found) return { os, browser, version: Number(found[1]), tablet: iPad || os === "android" && !/mobile/i.test(ua), inApp };
  }
  return { os, browser: "other", version: 0, tablet: iPad, inApp };
}
var isInstalledApp = () => inBrowser && (navigator.standalone === true || ["standalone", "minimal-ui", "fullscreen", "window-controls-overlay"].some((mode) => matchMedia(`(display-mode: ${mode})`).matches));
function manualWay({ os, browser, version, inApp }) {
  if (inApp) return "open-browser";
  if (os === "ios") return browser === "safari" ? "ios-safari" : "ios-other";
  if (os === "macos" && browser === "safari") return version >= 17 ? "mac-safari" : "none";
  if (os === "android" && browser === "firefox") return "android-menu";
  if (os === "windows" && browser === "firefox") return version >= 143 ? "firefox-windows" : "none";
  return "none";
}
var installEvent = null;
var installStore = createStore({ way: "none", ready: false, installed: false, direct: false, known: false });
async function install() {
  const event = installEvent;
  const { direct } = installStore.get();
  if (event) {
    installEvent = null;
    installStore.set({ ready: false, way: direct ? "prompt" : "none" });
    await event.prompt();
    return (await event.userChoice).outcome;
  }
  if (!direct) return "unavailable";
  try {
    await navigator.install();
    remember(true);
    return "accepted";
  } catch (error) {
    if (error.name === "AbortError") return "dismissed";
    console.warn("PWA UI: the browser refused to open its install window.", error);
    installStore.set({ direct: false, way: "none" });
    return "unavailable";
  }
}
function allowDirectInstall() {
  if (!inBrowser || typeof navigator.install !== "function" || window !== window.top || !isSecureContext) return;
  const { installed, way } = installStore.get();
  if (!installed) installStore.set({ direct: true, way: way === "none" ? "prompt" : way });
}
function remember(known) {
  if (known === installStore.get().known) return;
  memory.write("installed", known ? "1" : null);
  installStore.set({ known });
}
var ownOffer = false;
function offerInstallMyself() {
  ownOffer = true;
}
function takeInstallEvent(event) {
  if (ownOffer) event.preventDefault();
  installEvent = event;
  remember(false);
  installStore.set({ ready: true, way: "prompt" });
}
var networkStore = createStore({ online: true, changed: 0 });
async function checkConnection(url) {
  try {
    await fetch(url, { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(8e3) });
    setOnline(true);
    return true;
  } catch {
    setOnline(false);
    return false;
  }
}
function setOnline(online) {
  if (online !== networkStore.get().online) networkStore.set({ online, changed: Date.now() });
}
var updateStore = createStore({ state: "none" });
var watched = /* @__PURE__ */ new WeakSet();
var waiting = null;
var pressed = false;
var updateMessage = { type: "SKIP_WAITING" };
async function watchUpdates(registration, { message, checkEvery = 36e5 } = {}) {
  if (!inBrowser || !("serviceWorker" in navigator)) return;
  if (message !== void 0) updateMessage = message;
  const found = registration ?? await navigator.serviceWorker.ready;
  if (watched.has(found)) return;
  watched.add(found);
  const offer = (worker) => {
    if (!navigator.serviceWorker.controller) return;
    waiting = worker;
    updateStore.set({ state: "ready" });
  };
  const watch = (worker) => worker?.addEventListener("statechange", () => {
    if (worker.state === "installed") offer(worker);
  });
  if (found.waiting) offer(found.waiting);
  watch(found.installing);
  found.addEventListener("updatefound", () => watch(found.installing));
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (pressed) location.reload();
    else if (hadController) updateStore.set({ state: "reload" });
    hadController = true;
  });
  let last = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || Date.now() - last < checkEvery) return;
    last = Date.now();
    found.update().catch(() => {
    });
  });
}
function applyUpdate() {
  if (updateStore.get().state === "reload" || !waiting) {
    location.reload();
    return;
  }
  pressed = true;
  updateStore.set({ state: "working" });
  waiting.postMessage(updateMessage);
}
async function checkForUpdate() {
  const found = inBrowser && "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : void 0;
  if (!found) return "none";
  void watchUpdates(found);
  try {
    await found.update();
  } catch {
    return "failed";
  }
  const worker = found.installing;
  if (worker) await new Promise((done) => {
    worker.addEventListener("statechange", () => {
      if (worker.state !== "installing") setTimeout(done);
    });
  });
  return found.waiting || updateStore.get().state !== "none" ? "ready" : "current";
}
var pushStore = createStore({ status: "unknown" });
var toBytes = (key) => Uint8Array.from(atob((key + "=".repeat((4 - key.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")), (letter) => letter.charCodeAt(0));
async function refreshPush() {
  let status;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    status = detectDevice().os === "ios" && !isInstalledApp() ? "install-first" : "unsupported";
  } else if (Notification.permission === "denied") status = "blocked";
  else {
    const registration = await navigator.serviceWorker.getRegistration();
    status = Notification.permission === "granted" && registration && await registration.pushManager.getSubscription() ? "on" : "off";
  }
  pushStore.set({ status });
  return status;
}
async function turnOnPush({ key, save, topics = [] }) {
  if (await Notification.requestPermission() !== "granted") return { status: await refreshPush() };
  const registration = await navigator.serviceWorker.ready;
  const wanted = toBytes(key);
  let old = await registration.pushManager.getSubscription();
  const used = old?.options.applicationServerKey;
  if (old && used && String(new Uint8Array(used)) !== String(wanted)) {
    await old.unsubscribe();
    old = null;
  }
  const subscription = old ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: wanted });
  if (save) {
    const answer = await fetch(save, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription, topics }) }).catch(() => null);
    if (!answer?.ok) {
      if (!old) await subscription.unsubscribe();
      await refreshPush();
      throw new Error(`The subscription was not saved (${answer ? answer.status : "no answer"}).`);
    }
  }
  pushStore.set({ status: "on" });
  return { status: "on", subscription };
}
async function turnOffPush({ save } = {}) {
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) {
    if (save) await fetch(save, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: subscription.endpoint }) }).catch(() => {
    });
    await subscription.unsubscribe();
  }
  return refreshPush();
}
async function share(data = {}) {
  const url = new URL(data.url || location.href, location.href).href;
  if (navigator.share) {
    try {
      await navigator.share({ ...data, url });
      return "shared";
    } catch (error) {
      if (error.name === "AbortError") return "cancelled";
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}
async function setAppBadge(count) {
  if (!inBrowser || !("setAppBadge" in navigator)) return false;
  try {
    await (count > 0 ? navigator.setAppBadge(count) : navigator.clearAppBadge());
    return true;
  } catch {
    return false;
  }
}
var awakeStore = createStore({ on: false, supported: inBrowser && "wakeLock" in navigator });
var lock = null;
async function takeLock() {
  try {
    lock = await navigator.wakeLock.request("screen");
    return true;
  } catch {
    return false;
  }
}
async function keepAwake(on) {
  if (!awakeStore.get().supported) return false;
  if (on) awakeStore.set({ on: await takeLock() });
  else {
    awakeStore.set({ on: false });
    await lock?.release();
    lock = null;
  }
  return awakeStore.get().on;
}
var themeStore = createStore({ theme: "system" });
var ownTheme = false;
function setTheme(theme, save = true) {
  ownTheme = true;
  if (save) memory.write("theme", theme === "system" ? null : theme);
  const dark = theme === "dark" || theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches;
  const root = document.documentElement;
  root.dataset.theme = dark ? "dark" : "light";
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  themeStore.set({ theme });
}
async function readStorage() {
  if (!inBrowser || !navigator.storage?.estimate) return null;
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  return { used: usage, quota, safe: await navigator.storage.persisted?.() ?? false };
}
var syncStore = createStore({ state: "saved", pending: 0 });
var setSync = syncStore.set;
if (inBrowser) {
  networkStore.set({ online: navigator.onLine });
  addEventListener("online", () => setOnline(true));
  addEventListener("offline", () => setOnline(false));
  installStore.set({ installed: isInstalledApp(), way: isInstalledApp() ? "none" : manualWay(detectDevice()), known: memory.read("installed") === "1" });
  if (window.pwaInstallEvent) takeInstallEvent(window.pwaInstallEvent);
  addEventListener("beforeinstallprompt", takeInstallEvent);
  addEventListener("appinstalled", () => {
    installEvent = null;
    remember(true);
    installStore.set({ installed: true, ready: false, direct: false, way: "none" });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && awakeStore.get().on) void takeLock();
  });
  const saved = memory.read("theme");
  if (saved === "light" || saved === "dark") setTheme(saved, false);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (themeStore.get().theme === "system" && ownTheme) setTheme("system", false);
  });
}

export {
  createStore,
  inBrowser,
  memory,
  detectDevice,
  isInstalledApp,
  manualWay,
  installStore,
  install,
  allowDirectInstall,
  offerInstallMyself,
  networkStore,
  checkConnection,
  updateStore,
  watchUpdates,
  applyUpdate,
  checkForUpdate,
  pushStore,
  refreshPush,
  turnOnPush,
  turnOffPush,
  share,
  setAppBadge,
  awakeStore,
  keepAwake,
  themeStore,
  setTheme,
  readStorage,
  syncStore,
  setSync
};
