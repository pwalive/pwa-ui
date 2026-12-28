'use client';
/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import "../shared/chunk-GYL2D2AR.js";
import "../shared/chunk-IXQP3HZY.js";
import "../shared/chunk-IKD5EYWH.js";
import "../shared/chunk-23TCZ4IK.js";
import "../shared/chunk-GPKIWCZX.js";
import "../shared/chunk-7H6ES5LQ.js";
import "../shared/chunk-DL636YRP.js";
import "../shared/chunk-UFKUI6FE.js";
import {
  toast
} from "../shared/chunk-GM7QMULM.js";
import "../shared/chunk-TRPWADDM.js";
import "../shared/chunk-SMNBIIBF.js";
import "../shared/chunk-NF5KOWLC.js";
import "../shared/chunk-GEOFUU5L.js";
import "../shared/chunk-5PDR4BF4.js";
import "../shared/chunk-YV3233GO.js";
import "../shared/chunk-CD4PCRPH.js";
import "../shared/chunk-CCP7P5V4.js";
import {
  readManifest
} from "../shared/chunk-Q67VNKJS.js";
import "../shared/chunk-GH5UUJ6J.js";
import "../shared/chunk-FKMDJQ7C.js";
import "../shared/chunk-4YMHI5GG.js";
import "../shared/chunk-2HJOIKPW.js";
import {
  clearDrafts
} from "../shared/chunk-4Z22PY4O.js";
import "../shared/chunk-V7Y6GA67.js";
import {
  applyUpdate,
  awakeStore,
  install,
  installStore,
  keepAwake,
  networkStore,
  pushStore,
  refreshPush,
  setAppBadge,
  setSync,
  setTheme,
  share,
  syncStore,
  themeStore,
  turnOffPush,
  turnOnPush,
  updateStore,
  watchUpdates
} from "../shared/chunk-QVWCE453.js";
import {
  addTexts
} from "../shared/chunk-UVGHG33Q.js";

// src/react/hooks.ts
import { useEffect as useEffect2 } from "react";

// src/react/wrap.tsx
import { createElement, useEffect, useRef, useSyncExternalStore } from "react";
var dashed = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
function wrap(tag, always = {}) {
  return function Part({ ref, ...props }) {
    const own = useRef(null);
    const latest = useRef({});
    latest.current = props;
    const attributes = { ...always, suppressHydrationWarning: true };
    for (const [name, value] of Object.entries(props)) {
      if (name === "children" || name === "style" || name === "id" || name === "lang" || name === "slot") attributes[name] = value;
      else if (name === "className") attributes.class = value;
      else if (/^on[A-Z]/.test(name) || value === false || value === void 0 || value === null) continue;
      else attributes[dashed(name)] = value === true ? "" : String(value);
    }
    const events = Object.keys(props).filter((name) => /^on[A-Z]/.test(name)).sort().join();
    useEffect(() => {
      const element = own.current;
      if (!element || !events) return;
      const stops = events.split(",").map((name) => {
        const type = `pwa-${dashed(name[2].toLowerCase() + name.slice(3))}`;
        const run = (event) => {
          if (event.target === element) latest.current[name]?.(event);
        };
        element.addEventListener(type, run);
        return () => element.removeEventListener(type, run);
      });
      return () => stops.forEach((stop) => stop());
    }, [events]);
    useEffect(() => {
      own.current?.restore?.();
    }, []);
    return createElement(tag, { ...attributes, ref: (element) => {
      own.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    } });
  };
}
function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

// src/react/hooks.ts
var useInstall = () => {
  useEffect2(() => {
    void readManifest();
  }, []);
  return { ...useStore(installStore), install };
};
var useOnline = () => useStore(networkStore).online;
var useUpdate = () => {
  useEffect2(() => {
    void watchUpdates();
  }, []);
  return { ...useStore(updateStore), apply: applyUpdate };
};
var usePush = () => {
  useEffect2(() => {
    void refreshPush();
  }, []);
  return { ...useStore(pushStore), turnOn: turnOnPush, turnOff: turnOffPush };
};
var useAwake = () => ({ ...useStore(awakeStore), keepAwake });
var useTheme = () => ({ ...useStore(themeStore), setTheme });
var useSync = () => ({ ...useStore(syncStore), setSync });

// src/react/install-prompt.tsx
var InstallPrompt = wrap("pwa-install-prompt");

// src/react/install-button.tsx
var InstallButton = wrap("pwa-install-button");

// src/react/phone-link.tsx
var PhoneLink = wrap("pwa-phone-link");

// src/react/update-toast.tsx
var UpdateToast = wrap("pwa-update-toast");

// src/react/offline-bar.tsx
var OfflineBar = wrap("pwa-offline-bar");

// src/react/draft-keeper.tsx
var DraftKeeper = wrap("pwa-draft-keeper", { "data-wait": "" });

// src/react/whats-new.tsx
var WhatsNew = wrap("pwa-whats-new");

// src/react/push-prompt.tsx
var PushPrompt = wrap("pwa-push-prompt");

// src/react/share-button.tsx
var ShareButton = wrap("pwa-share-button");

// src/react/tab-bar.tsx
var TabBar = wrap("pwa-tab-bar");

// src/react/app-bar.tsx
var AppBar = wrap("pwa-app-bar");

// src/react/sheet.tsx
var Sheet = wrap("pwa-sheet");

// src/react/toaster.tsx
var Toaster = wrap("pwa-toaster");

// src/react/swipe-row.tsx
var SwipeRow = wrap("pwa-swipe-row");

// src/react/pull-refresh.tsx
var PullRefresh = wrap("pwa-pull-refresh");

// src/react/sync-status.tsx
var SyncStatus = wrap("pwa-sync-status");

// src/react/settings-screen.tsx
var SettingsScreen = wrap("pwa-settings-screen");

// src/react/storage-meter.tsx
var StorageMeter = wrap("pwa-storage-meter");

// src/react/awake-switch.tsx
var AwakeSwitch = wrap("pwa-awake-switch");

// src/react/theme-switch.tsx
var ThemeSwitch = wrap("pwa-theme-switch");

// src/react/store-badge.tsx
var StoreBadge = wrap("pwa-store-badge");
export {
  AppBar,
  AwakeSwitch,
  DraftKeeper,
  InstallButton,
  InstallPrompt,
  OfflineBar,
  PhoneLink,
  PullRefresh,
  PushPrompt,
  SettingsScreen,
  ShareButton,
  Sheet,
  StorageMeter,
  StoreBadge,
  SwipeRow,
  SyncStatus,
  TabBar,
  ThemeSwitch,
  Toaster,
  UpdateToast,
  WhatsNew,
  addTexts,
  clearDrafts,
  setAppBadge,
  setSync,
  share,
  toast,
  useAwake,
  useInstall,
  useOnline,
  usePush,
  useSync,
  useTheme,
  useUpdate
};
