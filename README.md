<p align="center">
  <a href="https://www.pwa.live/projects/pwa-ui/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/pwa-ui-dark.png">
      <img src="docs/images/pwa-ui-light.png" width="860" alt="PWA UI by pwa.live. 21 ready-made parts that turn a website into an app people keep.">
    </picture>
  </a>
</p>

# PWA UI

**Ready-made parts that turn a website into an app people keep.** An install prompt that also works on iPhone, updates that never lose a half-written form, an offline bar, forms that keep what people wrote, a polite notification question, a whole settings page and more.

For React, Next.js, Vue, Svelte, shadcn/ui and plain HTML. 21 parts, 11 languages, no dependencies.

```bash
npx shadcn@latest add pwalive/pwa-ui/install-prompt
```

```jsx
<InstallPrompt afterVisits={2} />
```

That is all. The name, icon and screenshots come from your manifest, the colors from your theme.

**[Try all parts in your browser](https://pwalive.github.io/pwa-ui/)**

[Why](#why) · [Get started](#get-started) · [All parts](#all-parts) · [Make it yours](#make-it-yours) · [How it is tested](#how-it-is-tested) · [Questions](#questions) · [Full reference](docs/parts.md) · [Guide](docs/guide.md)

## Why

Every web app needs these parts, and every team builds them again. The first version takes an hour. The hard cases come later:

- **iPhone has no install window.** People need steps, and they differ between Safari, Chrome on iPhone, Mac and Firefox. Inside Instagram nothing can be installed at all.
- **An update reloads the page** while somebody writes in a second tab, and the text is gone.
- **"Block" is final.** Ask for notifications too early and the browser never lets you ask again.
- **"Online" is not the internet.** The browser says online in a hotel Wi-Fi that lets nothing through.
- **A long form is lost** with one wrong tap, a full battery or a reload.
- **People find you on a computer** and want the app on their phone.
- **Five messages at once.** Install, update, cookies and news cover the page together.

These parts handle all of that. Floating messages wait for each other, "Not Now" is remembered, and a button that cannot work is not shown.

<p align="center"><img src="docs/images/phones.png" width="860" alt="Four phones: the install prompt, the steps on iPhone, the offline bar and the notification question"></p>

<p align="center"><img src="docs/images/more-phones.png" width="860" alt="Four phones: the settings screen, what is new after an update, a list row with its buttons, and a form with its draft"></p>

## Get started

### React, Next.js and shadcn/ui

The files are copied into your project and are yours to change:

```bash
npx shadcn@latest add pwalive/pwa-ui/all
```

```jsx
import { InstallPrompt } from '@/components/pwa-ui/react/install-prompt';
import { UpdateToast } from '@/components/pwa-ui/react/update-toast';
```

### As a package, for every framework

```bash
npm install github:pwalive/pwa-ui
```

```js
import { InstallPrompt } from '@pwalive/pwa-ui/react'; // React
import '@pwalive/pwa-ui';                              // Vue, Svelte, Angular, Astro
```

### Plain HTML

Take [pwa-ui.min.js](dist/pwa-ui.min.js) (44 KB compressed, with all languages) and put it on your server:

```html
<script type="module" src="/pwa-ui.min.js"></script>

<pwa-install-prompt after-visits="2"></pwa-install-prompt>
<pwa-offline-bar></pwa-offline-bar>
<pwa-update-toast></pwa-update-toast>
```

Your site needs a manifest to be installable, and a service worker to work offline. If you have none yet, [PWA Skills](https://github.com/pwalive/pwa-skills) lets your AI tool build them.

## All parts

| Part | What it does |
| --- | --- |
| [Install Prompt](docs/parts.md#install-prompt) | Offers the app. Opens the browser's own install window, or shows drawn steps on iPhone, iPad, Mac and Firefox. |
| [Install Button](docs/parts.md#install-button) | A button for menus and settings. Not there when the app cannot be installed. |
| [Continue on Your Phone](docs/parts.md#continue-on-your-phone) | Shows the page as a QR code on computers, so that people go on and install on their phone. |
| [Store Badge](docs/parts.md#store-badge) | Links to your app's page on the PWA Store at pwa.live. |
| [Update Message](docs/parts.md#update-message) | Says that a new version is ready and restarts the app after a yes. Never reloads over somebody's work. |
| [Offline Bar](docs/parts.md#offline-bar) | A calm line while there is no connection, and a short "Back online" afterwards. |
| [Sync Status](docs/parts.md#sync-status) | Shows whether changes have reached the server: saved, saving, waiting or failed. |
| [Keep My Draft](docs/parts.md#keep-my-draft) | Brings back what somebody wrote in a form after a reload, a crash or a closed tab. Never keeps passwords. |
| [Notification Question](docs/parts.md#notification-question) | Asks in your words before the browser does, with topics, and explains what to do on iPhone or when blocked. |
| [What's New](docs/parts.md#whats-new) | Tells people once after an update what they can do now. New visitors are left alone. |
| [Share Button](docs/parts.md#share-button) | Opens the share window of the device, or copies the link where there is none. |
| [Tab Bar](docs/parts.md#tab-bar) | The bottom menu of a phone app, with badges. Works before any script runs. |
| [App Bar](docs/parts.md#app-bar) | The top bar with the back button that installed apps are missing. |
| [Sheet](docs/parts.md#sheet) | A window from the bottom that people can pull down. Centered on wide screens. |
| [Toasts](docs/parts.md#toasts) | Short messages with one line of code: toast('Saved'). |
| [Swipe Row](docs/parts.md#swipe-row) | A list row with buttons behind it, as in the mail app of a phone. Works with mouse and keyboard too. |
| [Pull to Refresh](docs/parts.md#pull-to-refresh) | Pull down to load again, only in the installed app, where the reload button is missing. |
| [Settings Screen](docs/parts.md#settings-screen) | The whole settings page of an app in one element: install, notifications, look, storage, updates and your own links. |
| [Theme Switch](docs/parts.md#theme-switch) | System, light or dark, remembered on the device. |
| [Keep Screen On](docs/parts.md#keep-screen-on) | Stops the screen from turning off: for recipes, tickets and timers. |
| [Storage Meter](docs/parts.md#storage-meter) | Shows how much the app keeps on the device, and protects it from being cleared. |

You can also use [only the logic](docs/guide.md#without-the-parts) or the [React hooks](docs/guide.md#react-hooks): `useInstall`, `useOnline`, `useUpdate`, `usePush` and more.

## Make it yours

```css
:root {
  --pwa-accent: #14532d;
  --pwa-on-accent: #fff;
  --pwa-radius: 16px;
}
```

With shadcn/ui the parts use your theme by themselves. They follow the dark mode of your page, and speak English, Spanish, Portuguese, French, German, Japanese, Hindi, Russian, Korean, Indonesian and Chinese. [Change any word](docs/guide.md#languages) or add a language.

## See them all

Open the [live demo](https://pwalive.github.io/pwa-ui/). Change color, corners and language, and copy the code of each part.

To run it on your own computer:

```bash
git clone https://github.com/pwalive/pwa-ui
cd pwa-ui
npm run demo
```

Then open `http://localhost:4173/demo/`.

## How it is tested

`npm test` opens a real Chrome and uses the parts like a person: it installs, presses "Not Now" and comes back, cuts the connection, publishes a new version while two tabs are open, pulls the page down, swipes rows, writes half a form and closes the tab, and moves through windows with the keyboard. It also checks:

- React with server rendering, without a single warning
- a strict security policy without `unsafe-inline`
- that no text is ever read as HTML
- that every QR code is read correctly, at 20 sizes
- 19 browsers and devices, from Safari on iPad to Instagram's own browser
- that all 11 languages are complete

The iPhone, Mac and Firefox steps are tested with those browsers' names inside Chrome. If something looks different on a real device, [please tell us](https://github.com/pwalive/pwa-ui/issues).

## Questions

**Can I install on iPhone with one tap?**
No website can. Apple only allows it by hand, through the Share button. The part shows these steps clearly.

**Does it send data anywhere?**
No. Nothing is counted, nothing is loaded from other addresses, and there are no cookies.

**Do I need all 21 parts?**
No. Each one can be added alone and brings only what it needs.

**Which browsers?**
All current ones. A part whose feature is missing in a browser is not shown there, or offers the next best way. See [what works where](docs/guide.md#what-works-where).

**Is it accessible?**
Windows keep the focus and give it back, Escape closes them, messages are read out, buttons are big enough for fingers, and motion stops for people who turned it off.

## Your app is ready?

List it on the [PWA Store at pwa.live](https://www.pwa.live/list-your-app/). It is free, and people who like web apps can find it there. The [Store Badge](docs/parts.md#store-badge) links to it from your site.

## Also from pwa.live

[PWA Skills](https://github.com/pwalive/pwa-skills) teaches Claude Code, Codex, Cursor, Copilot, Gemini and other AI tools to build web apps that install, work offline and update safely.

## License

[MIT](LICENSE). Made by [pwa.live](https://www.pwa.live). [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changes](CHANGELOG.md)
