'use client';
/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import "../shared/chunk-2BT5KURJ.js";
import "../shared/chunk-HA2XH4AC.js";
import "../shared/chunk-LPU4WRDQ.js";
import {
  toast
} from "../shared/chunk-CNPHUDCW.js";
import "../shared/chunk-CPZ6SPR4.js";
import "../shared/chunk-CFOSGOE7.js";
import "../shared/chunk-YJEJNXRE.js";
import "../shared/chunk-OCZWRKPB.js";
import "../shared/chunk-GSDKYT2O.js";
import "../shared/chunk-EEW7TZF6.js";
import "../shared/chunk-R3SKQWT3.js";
import "../shared/chunk-WI5545A5.js";
import "../shared/chunk-GT5A7YXE.js";
import "../shared/chunk-BRI62LYL.js";
import "../shared/chunk-JGHHKPIJ.js";
import "../shared/chunk-M7HDIF23.js";
import "../shared/chunk-F6VTD7P5.js";
import "../shared/chunk-XAWP2EPT.js";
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
} from "../shared/chunk-B5RFYC32.js";
import {
  addTexts
} from "../shared/chunk-B76ZVYEN.js";

// src/react/hooks.ts
import { useEffect as useEffect2 } from "react";

// src/react/wrap.tsx
import { createElement, useEffect, useRef, useSyncExternalStore } from "react";
var dashed = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
function wrap(tag) {
  return function Part({ ref, ...props }) {
    const own = useRef(null);
    const latest = useRef({});
    latest.current = props;
    const attributes = { suppressHydrationWarning: true };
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
var useInstall = () => ({ ...useStore(installStore), install });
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

// src/react/update-toast.tsx
var UpdateToast = wrap("pwa-update-toast");

// src/react/offline-bar.tsx
var OfflineBar = wrap("pwa-offline-bar");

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

// src/react/pull-refresh.tsx
var PullRefresh = wrap("pwa-pull-refresh");

// src/react/sync-status.tsx
var SyncStatus = wrap("pwa-sync-status");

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
  InstallButton,
  InstallPrompt,
  OfflineBar,
  PullRefresh,
  PushPrompt,
  ShareButton,
  Sheet,
  StorageMeter,
  StoreBadge,
  SyncStatus,
  TabBar,
  ThemeSwitch,
  Toaster,
  UpdateToast,
  addTexts,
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
