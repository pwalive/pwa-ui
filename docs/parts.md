# All Parts

Every part with its attributes and events. In React the names are written together: `after-visits` is `afterVisits`, and the event `pwa-install-accepted` is `onInstallAccepted`.

[Install Prompt](#install-prompt) · [Install Button](#install-button) · [Continue on Your Phone](#continue-on-your-phone) · [Store Badge](#store-badge) · [Update Message](#update-message) · [Offline Bar](#offline-bar) · [Sync Status](#sync-status) · [Keep My Draft](#keep-my-draft) · [Notification Question](#notification-question) · [What's New](#whats-new) · [Share Button](#share-button) · [Tab Bar](#tab-bar) · [App Bar](#app-bar) · [Sheet](#sheet) · [Toasts](#toasts) · [Swipe Row](#swipe-row) · [Pull to Refresh](#pull-to-refresh) · [Settings Screen](#settings-screen) · [Theme Switch](#theme-switch) · [Keep Screen On](#keep-screen-on) · [Storage Meter](#storage-meter)

**For all parts:** `lang="de"` sets the language (else the page's language counts), and `theme="light"` or `theme="dark"` sets the look (else the page's look counts). Events start at the part and travel up, so one listener on `window` is enough. `event.detail` has the value.

**Previews:** `way`, `state` and `inline` show a part in a certain situation, for your design system or a screenshot. Leave them out in your app.

## Install Prompt

`<pwa-install-prompt>` · React: `InstallPrompt`

Shows a card when the app can be installed, and nothing when it is installed already. In Chrome, Edge and Samsung Internet the button opens the browser's own install window. On iPhone, iPad, Mac and Firefox a window shows the steps with the right icons. Inside Instagram and other apps it explains how to open the page in the real browser, but only after a tap on your own button.

| Attribute | Meaning |
| --- | --- |
| `name`, `icon` | Else they come from your manifest |
| `heading`, `text`, `button` | Your own words |
| `layout="banner"` | A narrow line in place of the card |
| `after-visits="2"` | Waits for the second visit. Default 1 |
| `delay="20"` | Waits 20 seconds on the page. Default 0 |
| `snooze-days="14"` | Days of silence after "Not Now". Default 14 |
| `manual` | Never opens by itself, only with `show()` |
| `inline` | Stays in its place in the page |
| `way` | Preview: `prompt`, `ios-safari`, `ios-other`, `mac-safari`, `android-menu`, `firefox-windows`, `open-browser` |

Events: `pwa-install-shown`, `pwa-install-accepted`, `pwa-install-dismissed`, `pwa-closed`. Method: `show()` opens the full window with your screenshots from the manifest.

## Install Button

`<pwa-install-button>` · React: `InstallButton`

A button for your menu or settings page. It is not there when nothing can be installed.

In Chrome and Edge from version 158 on computers it is there from the first moment and stays after a "no". Once the app was installed from this browser, it says "Open the App". Your manifest needs an `id` for this:

```json
{ "id": "/", "name": "Leafy" }
```

Without an `id`, and in older versions, it waits for the browser's own offer, as before.

| Attribute | Meaning |
| --- | --- |
| `label` | Your own words |
| `quiet` | Without the strong color |
| `show-installed` | Says "Installed" in the installed app, else nothing |
| `way` | Preview, as above |

Events: `pwa-install-accepted`, `pwa-install-dismissed`.

## Continue on Your Phone

`<pwa-phone-link>` · React: `PhoneLink`

For people who find your app on a computer: a button that shows the page as a QR code. The phone opens the same page, and there the app can be installed. The button is not there on phones and tablets. The code is drawn in the browser, no other service sees the address.

| Attribute | Meaning |
| --- | --- |
| `url="/"` | Another address. Default is the page people are on |
| `label` | Your own words on the button |
| `heading`, `text` | Your own words in the window |
| `quiet` | Without the strong color |
| `inline` | The code stays in the page, without a button |
| `manual` | No button, only opens with `show()` |
| `always` | Also on phones and tablets |

Events: `pwa-phone-shown`, `pwa-closed`. Methods: `show()`, `hide()`.

Everybody who can see the screen can scan the code. So do not put a sign-in link or a secret into the address.

## Store Badge

`<pwa-store-badge>` · React: `StoreBadge`

For the row with your App Store and Google Play badges. It links to your app on the PWA Store at pwa.live, where [listing is free](https://www.pwa.live/list-your-app/).

| Attribute | Meaning |
| --- | --- |
| `href` | The address of your app's page |
| `small-text`, `label` | The two lines |

## Update Message

`<pwa-update-toast>` · React: `UpdateToast`

Watches your service worker. When a new version waits, it asks. "Restart" starts it and reloads this page. Other open tabs are told and reload after their own yes, so nobody loses a half-written form.

Your service worker needs this, and must not call `skipWaiting()` by itself:

```js
addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') skipWaiting();
});
```

Workbox and Serwist already have it, when `skipWaiting` is off.

| Attribute | Meaning |
| --- | --- |
| `heading`, `text`, `button` | Your own words |
| `notes="/whats-new"`, `notes-label` | A link to your news |
| `inline`, `state` | Preview: `ready`, `working`, `reload` |

Events: `pwa-update-shown`, `pwa-update-later` and `pwa-update-accepted`. To save work first:

```js
addEventListener('pwa-update-accepted', async (event) => {
  event.preventDefault();
  await saveDraft();
  applyUpdate();
});
```

## Offline Bar

`<pwa-offline-bar>` · React: `OfflineBar`

| Attribute | Meaning |
| --- | --- |
| `position="bottom"` | Default is `top` |
| `check-url="/ping"` | A small address of yours. The bar asks it, and so notices Wi-Fi without internet |
| `updated="2027-01-05T16:25:00Z"` | When the content was loaded. The bar writes the time in the reader's language |
| `inline`, `state` | Preview: `offline`, `online` |

Events: `pwa-offline`, `pwa-online`.

## Sync Status

`<pwa-sync-status>` · React: `SyncStatus`

Your code reports, the part shows it:

```js
setSync({ state: 'waiting', pending: 3 }); // saved, saving, waiting, failed
```

| Attribute | Meaning |
| --- | --- |
| `quiet` | Nothing while all is saved |
| `state`, `pending` | Set them here in place of `setSync()` |

Event: `pwa-sync-retry`, when somebody presses "Try Again".

## Keep My Draft

`<pwa-draft-keeper>` · React: `DraftKeeper`

Put it around a form. What people write stays on their device until it is sent. After a reload, a crash or a closed tab it is back, with "Start Over" and "Undo".

```html
<pwa-draft-keeper name="contact">
  <form action="/contact" method="post">…</form>
</pwa-draft-keeper>
```

**Never kept:** passwords, one-time codes, card numbers, files, hidden fields, and everything inside `data-no-draft`. Fields need a `name` or an `id`.

A normal form forgets its draft when it is sent. When your own code sends it, say when it worked, because only you know:

```js
if ((await fetch('/contact', { method: 'POST', body })).ok) document.querySelector('pwa-draft-keeper').clear();
```

A draft only goes into fields that are still as your page made them. So it never replaces a newer text from your server.

| Attribute | Meaning |
| --- | --- |
| `name` | A name for this draft. Default is the address of the page and the form. For the edit page of a record, put its number into the name |
| `keep-days="7"` | Days until an old draft is deleted. Default 7 |
| `quiet` | Brings the draft back without a message |

Events: `pwa-draft-saved` and `pwa-draft-restored` with `{ time }`, `pwa-draft-removed`. Method: `clear()`. Call `clearDrafts()` when somebody signs out, else the next person on this device sees their text.

## Notification Question

`<pwa-push-prompt>` · React: `PushPrompt`

Asks in your words first. Only after "Turn On" comes the browser's own question, because a "Block" there is final. On iPhone it explains that the app has to be installed first. When blocked, it says where to allow it.

| Attribute | Meaning |
| --- | --- |
| `public-key` | Your public VAPID key |
| `save="/api/subscriptions"` | Your address. It gets `POST` with `{ subscription, topics }`, and `DELETE` with `{ endpoint }` |
| `topics="orders:Order updates,news:News"` | Checkboxes: a short id and the words |
| `heading`, `text`, `button` | Your own words |
| `float` | A card at the edge of the screen |
| `settings` | For your settings page: always there, with "Turn Off" |
| `snooze-days="30"` | Days of silence after "Not Now". Default 30 |
| `state` | Preview: `off`, `on`, `blocked`, `install-first` |

Events: `pwa-push-on` with `{ subscription, topics }`, `pwa-push-off`, `pwa-push-blocked`, `pwa-push-dismissed`, `pwa-push-error`. Call `turnOffPush({ save })` when somebody signs out, else the next person on this device gets their messages.

## What's New

`<pwa-whats-new>` · React: `WhatsNew`

Tells people once after an update what they can do now. New visitors see nothing, because for them everything is new. Put your own text inside:

```html
<pwa-whats-new version="1.4.0">
  <p>You can now plan your week in one view.</p>
</pwa-whats-new>
```

Or give it a file, with the newest version first. People who missed some versions see up to three of them:

```json
[
  { "version": "1.4.0", "date": "2027-01-05", "items": [
    { "icon": "moon", "title": "Dark Mode", "text": "Easier on your eyes at night." },
    { "image": "/news/week.png", "title": "Your Week in One View" }
  ] }
]
```

Icons: `bell`, `cloud`, `disk`, `download`, `moon`, `phone`, `screen`, `share`, `sparkles`, `sun` and all others in [src/element.ts](../src/element.ts).

| Attribute | Meaning |
| --- | --- |
| `version="1.4.0"` | Your version. With a file it is not needed |
| `src` | The address of the file, such as `/news.json` |
| `heading`, `text`, `button` | Your own words |
| `layout="window"` | Opens the window at once, without the small card |
| `manual` | Only opens with `show()`, for example from a link in your settings |
| `inline` | The card stays in its place in the page |
| `state="new"` | Preview |

Events: `pwa-news-shown`, `pwa-news-seen` with the version, `pwa-closed`. Methods: `show()`, `hide()`.

## Share Button

`<pwa-share-button>` · React: `ShareButton`

| Attribute | Meaning |
| --- | --- |
| `url`, `heading`, `text` | What to share. Else the page |
| `label` | The word on the button |
| `icon-only`, `quiet` | A smaller look |

Event: `pwa-share` with `shared` or `copied`.

## Tab Bar

`<pwa-tab-bar>` · React: `TabBar`

```html
<pwa-tab-bar>
  <a href="/"><svg>…</svg>Home</a>
  <a href="/orders" data-badge="3"><svg>…</svg>Orders</a>
</pwa-tab-bar>
```

Your links stay in your page, so they work before any script runs, and your router can use them. The bar marks the current page, hides while somebody types, and makes room for itself.

| Attribute | Meaning |
| --- | --- |
| `label` | Its name for screen readers |
| `only="app"` | Not in a browser tab, only in the installed app |
| `max-width="768"` | Hidden on wider screens. Default 768, `0` is always there |
| `manual` | You set `aria-current="page"` yourself |
| `inline` | Stays in its place in the page |

## App Bar

`<pwa-app-bar>` · React: `AppBar`

Installed apps have no back button on iPhone and computers. This one goes back, or home when there is nothing to go back to. With `"display_override": ["window-controls-overlay"]` in your manifest it moves into the title bar on computers.

| Attribute | Meaning |
| --- | --- |
| `heading` | The title |
| `back="always"` | Default `auto`: only in the installed app. Or `never` |
| `home="/"` | Where to go when there is no earlier page |
| `inline` | Stays in its place in the page |

Your own buttons go inside with `slot="start"` or `slot="end"`. Event: `pwa-back`. Call `preventDefault()` to go somewhere else.

## Sheet

`<pwa-sheet>` · React: `Sheet`

A window from the bottom, in the middle on wide screens. It closes with Escape, a click outside, a pull down, or any button of yours with `data-close`.

| Attribute | Meaning |
| --- | --- |
| `heading` | The title |
| `open` | Open or closed |

Events: `pwa-opened`, `pwa-closed`. Methods: `show()`, `close()`.

## Toasts

`<pwa-toaster>` · React: `Toaster`

```js
import { toast } from './pwa-ui.min.js';

toast('Order saved', { kind: 'good' });
const close = toast('Photo deleted', { action: { label: 'Undo', run: restore } });
```

`kind` is `good`, `bad` or nothing. `duration` is in milliseconds: 4000, or 8000 with an action, and `0` stays until `close()`. You only need the element for `position="top"`.

## Swipe Row

`<pwa-swipe-row>` · React: `SwipeRow`

A row of a list with buttons behind it, as in the mail app of a phone. The buttons are yours:

```html
<pwa-swipe-row>
  <button slot="start" data-tone="good">Done</button>
  Water the olive tree
  <button slot="end">Later</button>
  <button slot="end" data-tone="bad">Delete</button>
</pwa-swipe-row>
```

With a mouse there is a "…" button at the end of the row. The keyboard and screen readers reach the buttons directly. One row is open at a time.

`data-tone` colors a button: `bad`, `good` or `accent`. With `full`, pulling all the way presses the outer button. Offer an "Undo" then, for example with a [toast](#toasts).

Event: `pwa-row-opened` with `start` or `end`. Methods: `show('end')`, `hide()`.

## Pull to Refresh

`<pwa-pull-refresh>` · React: `PullRefresh`

Reloads the page, or runs your loading after the event `pwa-refresh`:

```js
addEventListener('pwa-refresh', (event) => event.detail.until(loadOrders()));
```

`always` also turns it on in a browser tab. Default is the installed app only, because browsers have their own.

## Settings Screen

`<pwa-settings-screen>` · React: `SettingsScreen`

The settings page of your app in one element. Each line is there only when it can do something on this device. Your own links and buttons go inside and become lines too:

```html
<pwa-settings-screen version="1.4.0" public-key="…" save="/api/subscriptions">
  <a href="/account">Your Account</a>
  <a href="/privacy">Privacy</a>
</pwa-settings-screen>
```

| Line | When it is there |
| --- | --- |
| `app` | Always: icon, name and version |
| `install` | The app can be installed |
| `phone` | On computers: the page as a QR code |
| `notifications` | You gave a `public-key`, and the browser can do it |
| `theme` | Always |
| `awake` | The browser can keep the screen on |
| `storage` | The browser tells how much is used |
| `update` | The page has a service worker |
| `share` | Always |

| Attribute | Meaning |
| --- | --- |
| `only="app,theme,update"` | Just these lines |
| `without="awake,phone"` | All but these |
| `version`, `name`, `icon` | The version of your app. Name and icon come from your manifest |
| `public-key`, `save` | For notifications, as in the [Notification Question](#notification-question) |
| `state="all"` | Preview |

Events: `pwa-install-accepted`, `pwa-push-on`, `pwa-push-off`, `pwa-push-blocked`, `pwa-push-error`, `pwa-theme`, `pwa-awake`, `pwa-share`, `pwa-storage-protected`, `pwa-update-accepted`. Call `preventDefault()` on the last one to save work first, then `applyUpdate()`.

## Theme Switch

`<pwa-theme-switch>` · React: `ThemeSwitch`

Sets `data-theme`, the class `dark` and `color-scheme` on `<html>` and remembers the choice. `icons-only` is the small look. Event: `pwa-theme` with `system`, `light` or `dark`.

To avoid a light flash in dark mode, put this small file in `<head>` before your styles:

```js
const saved = localStorage.getItem('pwa-ui:theme');
if (saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)) document.documentElement.classList.add('dark');
```

## Keep Screen On

`<pwa-awake-switch>` · React: `AwakeSwitch`

For recipes, tickets and timers. `label` is your own text. Not there when the browser cannot do it. Event: `pwa-awake` with `true` or `false`.

## Storage Meter

`<pwa-storage-meter>` · React: `StorageMeter`

Shows how much the app keeps on this device, and offers to protect it from being cleared. `heading` is your own text. Event: `pwa-storage-protected`.
