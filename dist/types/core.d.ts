export interface Store<T> {
    get(): T;
    set(next: Partial<T>): void;
    /** Calls you on every change. Returns a function that stops it. */
    subscribe(listener: () => void): () => void;
}
export declare function createStore<T extends object>(first: T): Store<T>;
export declare const inBrowser: boolean;
/** Storage can be full or blocked. Then the app simply forgets. */
export declare const memory: {
    read(key: string): string | null;
    write(key: string, value: string | null): void;
    /** "Not now": quiet for some days. */
    snooze(key: string, days: number): void;
    snoozed: (key: string) => boolean;
};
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
/** Reads a user agent text. Without arguments: this browser. */
export declare function detectDevice(ua?: string, touchPoints?: number): Device;
/** True in the app's own window, false in a browser tab. */
export declare const isInstalledApp: () => boolean;
/** The way this browser installs apps. 'prompt' has its own window, the others need a few words of help. */
export type InstallWay = 'prompt' | 'ios-safari' | 'ios-other' | 'mac-safari' | 'android-menu' | 'firefox-windows' | 'open-browser' | 'none';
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
export declare function manualWay({ os, browser, version, inApp }: Device): InstallWay;
export declare const installStore: Store<InstallState>;
/**
 * Opens the browser's install window. Call it from a click, with nothing awaited before it.
 * 'unavailable' means: this browser has none, show steps instead.
 */
export declare function install(): Promise<'accepted' | 'dismissed' | 'unavailable'>;
/**
 * Turns on `navigator.install()`, where the browser has it. The browser wants an `id` in the manifest for this,
 * so readManifest() calls it when it finds one. Without the parts: call it yourself.
 */
export declare function allowDirectInstall(): void;
/** From now on your page offers the install, so the browser's own small bar stays away. The install parts call this. */
export declare function offerInstallMyself(): void;
export interface NetworkState {
    online: boolean; /** Time of the last change, 0 before the first. */
    changed: number;
}
export declare const networkStore: Store<NetworkState>;
/** `navigator.onLine` is also true in a Wi-Fi without internet. This asks a real address. */
export declare function checkConnection(url: string): Promise<boolean>;
export interface UpdateState {
    /** 'ready': a new version waits. 'reload': another tab already started it. */
    state: 'none' | 'ready' | 'working' | 'reload';
}
export declare const updateStore: Store<UpdateState>;
/**
 * Watches a service worker for new versions. Finds the page's own worker when you pass none.
 * The worker must wait, and start on a message: `if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()`.
 */
export declare function watchUpdates(registration?: ServiceWorkerRegistration | null, { message, checkEvery }?: {
    message?: unknown;
    checkEvery?: number;
}): Promise<void>;
/** Starts the waiting version and reloads this page. */
export declare function applyUpdate(): void;
/** Asks your server for a new version now. 'ready': one waits, and updateStore knows. 'none': the page has no service worker. */
export declare function checkForUpdate(): Promise<'ready' | 'current' | 'failed' | 'none'>;
export type PushStatus = 'unknown' | 'off' | 'on' | 'blocked' | 'install-first' | 'unsupported';
export declare const pushStore: Store<{
    status: PushStatus;
}>;
export declare function refreshPush(): Promise<PushStatus>;
export interface PushOptions {
    /** The public VAPID key. */
    key: string;
    /** Your address that saves subscriptions. It gets `{ subscription, topics }` as JSON. */
    save?: string;
    topics?: string[];
}
/** Asks for permission and subscribes. Call it from a click. */
export declare function turnOnPush({ key, save, topics }: PushOptions): Promise<{
    status: PushStatus;
    subscription?: PushSubscription;
}>;
/** Also call this when a person signs out, or the next one on this device gets their messages. */
export declare function turnOffPush({ save }?: {
    save?: string;
}): Promise<PushStatus>;
/** Opens the share window, or copies the link where there is none. */
export declare function share(data?: {
    title?: string;
    text?: string;
    url?: string;
}): Promise<'shared' | 'copied' | 'cancelled' | 'failed'>;
/** The number on the app icon. 0 removes it. */
export declare function setAppBadge(count: number): Promise<boolean>;
export declare const awakeStore: Store<{
    on: boolean;
    supported: boolean;
}>;
/** Keeps the screen on, also after the person comes back to the page. */
export declare function keepAwake(on: boolean): Promise<boolean>;
export type Theme = 'system' | 'light' | 'dark';
export declare const themeStore: Store<{
    theme: Theme;
}>;
/** Sets `data-theme`, the class `dark` and `color-scheme` on the page, and remembers the choice. */
export declare function setTheme(theme: Theme, save?: boolean): void;
export interface StorageState {
    used: number;
    quota: number; /** The browser will not clear it by itself. */
    safe: boolean;
}
export declare function readStorage(): Promise<StorageState | null>;
export interface SyncState {
    state: 'saved' | 'saving' | 'waiting' | 'failed'; /** Changes that are not on the server yet. */
    pending: number;
}
export declare const syncStore: Store<SyncState>;
export declare const setSync: (next: Partial<SyncState>) => void;
declare global {
    interface Window {
        pwaInstallEvent?: Event;
    }
}
