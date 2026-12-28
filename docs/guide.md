# Guide

[Colors and shape](#colors-and-shape) · [Languages](#languages) · [Without the parts](#without-the-parts) · [React hooks](#react-hooks) · [Vue and Svelte](#vue-and-svelte) · [Next.js](#nextjs) · [Security policy](#security-policy) · [What works where](#what-works-where)

## Colors and shape

Set these on `:root`, or on one part:

```css
:root {
  --pwa-accent: #14532d;
  --pwa-on-accent: #fff;
  --pwa-radius: 16px;
}
```

| Variable | What it colors |
| --- | --- |
| `--pwa-accent`, `--pwa-on-accent` | The main button and its text |
| `--pwa-link` | Links and the current tab |
| `--pwa-bg`, `--pwa-text`, `--pwa-soft` | Card, text and quiet text |
| `--pwa-line`, `--pwa-pale` | Lines and quiet areas |
| `--pwa-good`, `--pwa-bad` | Good and bad news |
| `--pwa-shadow` | The shadow of floating parts |
| `--pwa-radius`, `--pwa-font` | Corners and font |
| `--pwa-layer` | The `z-index` of floating parts. Default 1000 |

Each color has a version for dark pages, such as `--pwa-bg-dark`.

**shadcn/ui:** the parts take your colors by themselves. With the package, add `@import "@pwalive/pwa-ui/shadcn.css";`.

**Dark mode:** the parts look at your page, not only at the device. A page that is always light keeps light parts at night. They follow the class `dark`, `data-theme`, `data-bs-theme` and `color-scheme`.

## Languages

English, Spanish, Portuguese, French, German, Japanese, Hindi, Russian, Korean, Indonesian and Chinese. The parts read `lang` from your page. `pwa-ui.min.js` has all of them. With the package or shadcn, load what you need:

```js
import '@pwalive/pwa-ui/lang/de'; // one language
import '@pwalive/pwa-ui/languages'; // all of them
```

Change some words, or add a language:

```js
addTexts('de', { install_button: 'App holen' });
addTexts('nl', { install_button: 'App installeren', not_now: 'Niet nu' });
```

What you leave out stays English. All keys are in [src/texts.ts](../src/texts.ts).

## Without the parts

The same logic, for your own design:

```js
import { install, installStore, manualWay, detectDevice } from '@pwalive/pwa-ui/core';

installStore.subscribe(() => {
  const { ready, installed, way } = installStore.get(); // way: 'prompt', 'ios-safari', … or 'none'
});
button.onclick = async () => {
  if (await install() === 'unavailable') showSteps(manualWay(detectDevice()));
};
```

`allowDirectInstall()` turns on the browser's install function, which Chrome and Edge have from version 158 on computers. Call it when your manifest has an `id`. The parts and `useInstall` do this by themselves.

Also there: `networkStore`, `checkConnection`, `updateStore`, `watchUpdates`, `checkForUpdate`, `applyUpdate`, `pushStore`, `turnOnPush`, `turnOffPush`, `share`, `setAppBadge`, `keepAwake`, `setTheme`, `readStorage`, `setSync`.

**If your scripts load late**, catch the browser's install event early. Put this in a small file in `<head>`:

```js
addEventListener('beforeinstallprompt', (event) => { event.preventDefault(); window.pwaInstallEvent = event; });
```

## React hooks

```jsx
import { useInstall, useOnline, useUpdate, usePush, useAwake, useTheme, useSync } from '@pwalive/pwa-ui/react';

const { way, installed, install } = useInstall(); // show your button when way is not "none"
const online = useOnline();
const { state, apply } = useUpdate();
const { status, turnOn, turnOff } = usePush();
```

They work in React 18 and 19 and give a safe first value on the server.

## Vue and Svelte

Import once, then write the tags as in HTML:

```js
import '@pwalive/pwa-ui';
```

Vue needs to know that the tags are not Vue components. In `vite.config.js`:

```js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('pwa-') } } })
```

Events: `@pwa-install-accepted="…"` in Vue, `onpwa-install-accepted={…}` in Svelte 5.

## Next.js

The React parts have `'use client'` inside, so you can put them straight into `layout.tsx`:

```jsx
import { InstallPrompt, OfflineBar, UpdateToast } from '@pwalive/pwa-ui/react';

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <OfflineBar />
        <UpdateToast />
        <InstallPrompt afterVisits={2} />
      </body>
    </html>
  );
}
```

## Security policy

The parts run under a strict Content-Security-Policy without `unsafe-inline`. The demo uses one. They load nothing from other addresses, set no cookies and send nothing anywhere. In `localStorage` they keep only what they need: the number of visits, "Not Now", the chosen look, the last version that was shown, whether the app was installed, and drafts when you use [Keep My Draft](parts.md#keep-my-draft). All of it is under `pwa-ui:`.

## What works where

| | Chrome, Edge, Samsung | Safari on iPhone and iPad | Safari on Mac | Firefox |
| --- | --- | --- | --- | --- |
| Install | The browser's window | Drawn steps | Drawn steps, from version 17 | Steps on Android, and on Windows from version 143 |
| Install again after a "no" | On computers, from version 158 | Drawn steps | Drawn steps | Steps |
| Update message | Yes | Yes | Yes | Yes |
| Notifications | Yes | In the installed app, from iOS 16.4 | Yes | Yes |
| Share | The device window, or copy | The device window | The device window | Copy on computers |
| Keep screen on | Yes | From 16.4 | From 16.4 | From 126 |

A part whose feature is missing is not there, or offers the next best way. A dead button is never shown.
