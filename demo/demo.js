import { addTexts, toast } from '../dist/pwa-ui.min.js';

const $ = (query, from = document) => from.querySelector(query);
const all = (query, from = document) => [...from.querySelectorAll(query)];
const make = (html) => { const box = document.createElement('template'); box.innerHTML = html.trim(); return box.content; };

let language = 'en';

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---------------------------------------------------------------- the parts, with their previews and code

const LEAFY = 'name="Leafy" icon="img/leafy.svg"';
const icons = {
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20"/></svg>',
  bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 12H4zM9 8V7a3 3 0 0 1 6 0v1"/></svg>',
};
const MENU = `<a href="#parts" aria-current="page">${icons.home}Home</a><a href="#parts">${icons.search}Search</a><a href="#parts" data-badge="3">${icons.bag}Orders</a>`;
const PARTS = [
  { group: 'Install', id: 'install-prompt', title: 'Install Prompt', text: 'Offers the app. Opens the browser’s own install window, or shows drawn steps where there is none. Name, icon and screenshots come from your manifest.',
    fit: 1, preview: (x) => `<pwa-install-prompt inline ${LEAFY} ${x}></pwa-install-prompt>`, code: { tag: 'install-prompt', attrs: ['after-visits="2"'], event: 'install-accepted' },
    picks: [['Chrome', 'way="prompt"'], ['iPhone', 'way="ios-safari"'], ['Mac', 'way="mac-safari"'], ['Firefox', 'way="firefox-windows"'], ['Inside Instagram', 'way="open-browser"'], ['Banner', 'way="prompt" layout="banner"']] },
  { group: 'Install', id: 'install-button', title: 'Install Button', text: 'For your menu or settings. It is not there when the app cannot be installed, so it never does nothing.',
    preview: () => '<pwa-install-button way="ios-safari"></pwa-install-button><pwa-install-button way="android-menu" quiet></pwa-install-button>', code: { tag: 'install-button', attrs: ['quiet'], event: 'install-accepted' } },
  { group: 'Install', id: 'phone-link', title: 'Continue on Your Phone', text: 'For people on a computer: shows this page as a QR code, so that they go on, and install, on their phone. Point your camera at it, it works.',
    fit: 1, preview: (x) => `<div class="mid"><pwa-phone-link always url="https://pwalive.github.io/pwa-ui/" ${x}></pwa-phone-link></div>`, code: { tag: 'phone-link', attrs: ['quiet'], event: 'phone-shown' }, picks: [['In the Page', 'inline'], ['Button', '']] },
  { group: 'Install', id: 'store-badge', title: 'Store Badge', text: 'Next to your App Store and Google Play badges: a link to your app’s page on the PWA Store at pwa.live. Listing is free.',
    preview: () => '<pwa-store-badge href="https://www.pwa.live/directory/submit/"></pwa-store-badge>', code: { tag: 'store-badge', attrs: ['href="https://www.pwa.live/directory/your-app/"'] } },
  { group: 'Stay Connected', id: 'update-toast', title: 'Update Message', text: 'Watches your service worker, says when a new version is ready and restarts after a yes. It never reloads over somebody’s work, also not in other tabs.',
    fit: 1, preview: (x) => `<pwa-update-toast inline ${x}></pwa-update-toast>`, code: { tag: 'update-toast', attrs: ['notes="/whats-new"'], event: 'update-accepted' }, picks: [['Ready', 'state="ready"'], ['Working', 'state="working"'], ['Another Tab', 'state="reload"']] },
  { group: 'Stay Connected', id: 'offline-bar', title: 'Offline Bar', text: 'A calm line while there is no connection, and a short “Back online” afterwards. With an address to check, it also notices Wi-Fi without internet.',
    fit: 1, preview: (x) => `<pwa-offline-bar inline ${x}></pwa-offline-bar>`, code: { tag: 'offline-bar', attrs: ['check-url="/ping"'], event: 'offline' }, picks: [['Offline', 'state="offline"'], ['With Time', () => `state="offline" updated="${new Date().toISOString()}"`], ['Back Online', 'state="online"']] },
  { group: 'Stay Connected', id: 'sync-status', title: 'Sync Status', text: 'People trust an app that tells them whether their work is safe. Report it with one line: setSync({ state: \'waiting\', pending: 3 }).',
    preview: () => '<pwa-sync-status state="saved"></pwa-sync-status><pwa-sync-status state="saving"></pwa-sync-status><pwa-sync-status state="waiting" pending="3"></pwa-sync-status><pwa-sync-status state="failed"></pwa-sync-status>', code: { tag: 'sync-status', attrs: [], event: 'sync-retry' } },
  { group: 'Stay Connected', id: 'draft-keeper', title: 'Keep My Draft', text: 'Goes around a form. Write something here and reload the page: it is back. Passwords, codes and card numbers are never kept.',
    fit: 1, preview: () => '<pwa-draft-keeper name="demo"><form class="demo-form" action="#draft-keeper"><label>Your Plant<input name="plant" autocomplete="off"></label><label>What Happened?<textarea name="story" rows="3"></textarea></label><button class="demo-button">Send</button></form></pwa-draft-keeper>',
    code: { tag: 'draft-keeper', attrs: ['name="contact"'], inside: '\n  <form action="/contact" method="post">…</form>\n', event: 'draft-restored' } },
  { group: 'Engage', id: 'push-prompt', title: 'Notification Question', text: 'A “Block” in the browser’s own question is final. So this part asks in your words first, offers topics, and knows what to say on iPhone.',
    fit: 1, preview: (x) => `<pwa-push-prompt ${x}></pwa-push-prompt>`, code: { tag: 'push-prompt', attrs: ['public-key="BEl62iUYgUivxIkv69yViEuiBIa-Ib9…"', 'save="/api/subscriptions"', 'topics="orders:Order updates,news:News"'], event: 'push-on' },
    picks: [['Question', 'state="off"'], ['Topics', 'state="off" topics="orders:Order updates,offers:Offers,news:News"'], ['On', 'state="on"'], ['Blocked', 'state="blocked"'], ['iPhone', 'state="install-first"']] },
  { group: 'Engage', id: 'whats-new', title: 'What’s New', text: 'Tells people once after an update what they can do now. New visitors are left alone, and it waits until no other message is open.',
    fit: 1, preview: () => '<pwa-whats-new inline state="new" src="news.json"></pwa-whats-new>', code: { tag: 'whats-new', attrs: ['src="/news.json"'], event: 'news-seen' } },
  { group: 'Engage', id: 'share-button', title: 'Share Button', text: 'Opens the share window of the device. Where there is none, it copies the link and says so.',
    preview: () => '<pwa-share-button></pwa-share-button><pwa-share-button quiet></pwa-share-button><pwa-share-button quiet icon-only></pwa-share-button>', code: { tag: 'share-button', attrs: ['heading="Look at this"'], event: 'share' } },
  { group: 'App Layout', id: 'tab-bar', title: 'Tab Bar', text: 'The bottom menu of a phone app. Your own links go inside, so it works before any script runs. Marks the page, shows badges, keeps clear of the iPhone home line.',
    fit: 1, preview: () => `<div class="mini"><p>Your page</p><pwa-tab-bar inline manual>${MENU}</pwa-tab-bar></div>`, code: { tag: 'tab-bar', attrs: [], inside: '\n  <a href="/"><svg …/>Home</a>\n  <a href="/search"><svg …/>Search</a>\n  <a href="/orders" data-badge="3"><svg …/>Orders</a>\n' } },
  { group: 'App Layout', id: 'app-bar', title: 'App Bar', text: 'Installed apps have no browser buttons. This bar brings the back button there, keeps clear of the notch and moves into the title bar on computers.',
    fit: 1, preview: () => '<div class="mini"><pwa-app-bar inline heading="Order 1204" back="always"><pwa-share-button slot="end" quiet icon-only></pwa-share-button></pwa-app-bar><p>Your page</p></div>', code: { tag: 'app-bar', attrs: ['heading="Order 1204"', 'home="/"'], event: 'back' } },
  { group: 'App Layout', id: 'sheet', title: 'Sheet', text: 'A window from the bottom that people can pull down. On wide screens it sits in the middle. Focus, Escape and screen readers are taken care of.',
    preview: () => '<button type="button" class="demo-button" data-run="sheet">Open the Sheet</button>', code: { tag: 'sheet', attrs: ['heading="Filter"'], inside: '\n  Your content, with <button data-close>Done</button>\n', event: 'closed' } },
  { group: 'App Layout', id: 'toaster', title: 'Toasts', text: 'Short messages with one line of code. They stay clear of your tab bar and never stack higher than three.',
    preview: () => '<button type="button" class="demo-button" data-run="toast-good">Saved</button><button type="button" class="demo-button" data-run="toast-undo">With Undo</button><button type="button" class="demo-button" data-run="toast-bad">Problem</button>',
    raw: { HTML: "toast('Order saved', { kind: 'good' });\n\ntoast('Photo deleted', {\n  action: { label: 'Undo', run: restore },\n});", React: "import { toast } from '@/components/pwa-ui/react/toaster';\n\ntoast('Order saved', { kind: 'good' });" } },
  { group: 'App Layout', id: 'swipe-row', title: 'Swipe Row', text: 'A list row with buttons behind it, as in the mail app of a phone. Swipe with your finger, or use the “…” button with a mouse. The keyboard works too.',
    fit: 1, preview: () => `<div class="mini list">${[['Monstera', 'Water now, 300 ml'], ['Olive Tree', 'Turn to the sun'], ['Basil', 'Pick the top leaves']].map(([plant, job]) => `<pwa-swipe-row full><button type="button" slot="start" data-tone="good" data-run="row-done">Done</button><div class="job"><b>${plant}</b><span>${job}</span></div><button type="button" slot="end" data-run="row-later">Later</button><button type="button" slot="end" data-tone="bad" data-run="row-delete">Delete</button></pwa-swipe-row>`).join('')}</div>`,
    code: { tag: 'swipe-row', attrs: ['full'], inside: '\n  Water the olive tree\n  <button slot="end">Later</button>\n  <button slot="end" data-tone="bad">Delete</button>\n', event: 'row-opened' } },
  { group: 'App Layout', id: 'pull-refresh', title: 'Pull to Refresh', text: 'Pull down to load again. Only in the installed app, because that is where the reload button is missing.',
    preview: () => '<button type="button" class="demo-button" data-run="refresh">Refresh Now</button>', code: { tag: 'pull-refresh', attrs: [], event: 'refresh', does: 'event.detail.until(loadNews())' } },
  { group: 'Settings', id: 'settings-screen', title: 'Settings Screen', text: 'The whole settings page of your app in one element. Each line is there only when it can do something on this device, and your own links become lines too.',
    fit: 1, preview: () => `<pwa-settings-screen state="all" version="2.1.0" ${LEAFY}><a href="#settings-screen">Your Account</a><a href="#settings-screen">Privacy</a></pwa-settings-screen>`,
    code: { tag: 'settings-screen', attrs: ['version="2.1.0"', 'public-key="BEl62iUYgUivxIkv…"', 'save="/api/subscriptions"'], inside: '\n  <a href="/account">Your Account</a>\n  <a href="/privacy">Privacy</a>\n', event: 'push-on' } },
  { group: 'Settings', id: 'theme-switch', title: 'Theme Switch', text: 'System, light or dark. Works with Tailwind, shadcn/ui, Bootstrap and plain CSS, and is remembered on the device.',
    preview: () => '<pwa-theme-switch></pwa-theme-switch><pwa-theme-switch icons-only></pwa-theme-switch>', code: { tag: 'theme-switch', attrs: [], event: 'theme' } },
  { group: 'Settings', id: 'awake-switch', title: 'Keep Screen On', text: 'For recipes, tickets, timers and sheet music. Also after people come back to the app.',
    fit: 1, preview: () => '<pwa-awake-switch></pwa-awake-switch>', code: { tag: 'awake-switch', attrs: ['label="Keep the recipe visible"'], event: 'awake' } },
  { group: 'Settings', id: 'storage-meter', title: 'Storage Meter', text: 'Shows how much the app keeps on this device, and asks the browser never to clear it.',
    fit: 1, preview: () => '<pwa-storage-meter></pwa-storage-meter>', code: { tag: 'storage-meter', attrs: [], event: 'storage-protected' } },
];

const DRAWN = {
  'install-prompt': 'M7.500 3.500h9A1.500 1.500 0 0 1 18 5v14a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19V5a1.500 1.500 0 0 1 1.500-1.500zM12 7v6M9.500 10.700L12 13.200l2.500-2.500M10.500 17h3',
  'install-button': 'M12 4v10M8 10.500l4 4 4-4M5 19.500h14',
  'phone-link': 'M4.500 4.500H10V10H4.500zM14 4.500h5.500V10H14zM4.500 14H10v5.500H4.500zM14 14h2.200v2.200M19.500 14v2.200M14 19.500h2.200M19.500 19.500h-.01',
  'store-badge': 'M5.500 8.500h13l1 11h-15zM9 11V7a3 3 0 0 1 6 0v4',
  'update-toast': 'M19 12a7 7 0 0 1-12.300 4.600M5 12a7 7 0 0 1 12.300-4.600M17.500 3.800v3.700h-3.700M6.500 20.200v-3.700h3.700',
  'offline-bar': 'M4.500 4.500l15 15M8.500 15.300a5.200 5.200 0 0 1 5.400-1.100M5 11.700a10.500 10.500 0 0 1 4.300-2.600M13 8.600a10.500 10.500 0 0 1 6 3.100M12 18.700h.01',
  'sync-status': 'M7 18.500a4 4 0 0 1-.6-7.960A5.500 5.500 0 0 1 17 9.600a4.500 4.500 0 0 1 .3 8.900zM9 13.800l2 2 3.800-3.800',
  'draft-keeper': 'M12.500 4.500h-6A1.500 1.500 0 0 0 5 6v12.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500v-6M9.500 15l.6-3 7.400-7.400a1.500 1.500 0 0 1 2.300 2.300l-7.400 7.400z',
  'push-prompt': 'M18 9.500a6 6 0 1 0-12 0c0 5.500-2 6.500-2 6.500h16s-2-1-2-6.500M10 19.500a2 2 0 0 0 4 0',
  'whats-new': 'M10.500 4.500l1.800 5 5 1.800-5 1.800-1.800 5-1.800-5-5-1.800 5-1.800zM18.200 15.500v4.500M16 17.700h4.500',
  'share-button': 'M12 14.500V4M8.300 7.500L12 3.800l3.700 3.700M7.500 11H6v8.500h12V11h-1.500',
  'tab-bar': 'M5.500 4h13A1.500 1.500 0 0 1 20 5.500v13a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-13A1.500 1.500 0 0 1 5.500 4zM4 14.500h16M8 17.200h.01M12 17.200h.01M16 17.200h.01',
  'app-bar': 'M5.500 4h13A1.500 1.500 0 0 1 20 5.500v13a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-13A1.500 1.500 0 0 1 5.500 4zM4 9.500h16M7.500 6.800h.01M11 6.800h5.500',
  'sheet': 'M5.500 4h13A1.500 1.500 0 0 1 20 5.500v13a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-13A1.500 1.500 0 0 1 5.500 4zM4 11.500h16M10 14.500h4',
  'toaster': 'M6 13h12a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2zM8 16h.01M11.500 16H16M6 9h12M8.500 5h7',
  'swipe-row': 'M5 7h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM15.500 7v10M12 12H7.500M9.300 10.200L7.500 12l1.800 1.800',
  'pull-refresh': 'M12 4v8.500M8.800 9.500l3.200 3.200 3.200-3.200M5 12.500a7 7 0 0 0 14 0',
  'settings-screen': 'M4 7.500h8.500M17.500 7.500H20M4 16.500h2.500M11.500 16.500H20M15 5a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM9 14a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',
  'theme-switch': 'M19.500 14.300A8 8 0 0 1 9.700 4.500a8 8 0 1 0 9.800 9.800z',
  'awake-switch': 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400',
  'storage-meter': 'M19 6.500C19 7.900 15.900 9 12 9S5 7.900 5 6.500 8.100 4 12 4s7 1.100 7 2.500zM5 6.500v11C5 18.900 8.100 20 12 20s7-1.100 7-2.500v-11M5 12c0 1.400 3.100 2.500 7 2.500s7-1.100 7-2.500',
};
const GROUPS = [...new Set(PARTS.map((part) => part.group))];
const mark = (part) => `<span class="mark t${GROUPS.indexOf(part.group)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DRAWN[part.id]}"/></svg></span>`;

const name = (id) => id.replace(/(^|-)(\w)/g, (_, dash, letter) => letter.toUpperCase());
const camel = (id) => id.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
function codeFor({ tag, attrs, inside = '', event, does = 'console.log(event.type)' }) {
  const put = (first, list, last, body) => { const items = list.filter(Boolean); const line = `<${first}${items.map((item) => ` ${item}`).join('')}>`; const open = line.length > 62 ? `<${first}\n  ${items.join('\n  ')}\n>` : line; return body ? `${open}${body}</${last}>` : last === name(tag) ? `${open.replace(/\n?>$/, (end) => end.startsWith('\n') ? '\n/>' : ' />')}` : `${open}</${last}>`; };
  const props = attrs.map((item) => { const [key, ...value] = item.split('='); const v = value.join('='); return camel(key) + (!v ? '' : /^"\d+"$/.test(v) ? `={${v.slice(1, -1)}}` : `=${v}`); });
  const html = put(`pwa-${tag}`, attrs, `pwa-${tag}`, inside);
  return {
    HTML: html + (event ? `\n\n<script>\n  addEventListener('pwa-${event}', (event) => {\n    ${does};\n  });\n</script>` : ''),
    React: `import { ${name(tag)} } from '@/components/pwa-ui/react/${tag}';\n\n${put(name(tag), [...props, event && `on${name(event)}={(event) => ${does}}`], name(tag), inside.replace(/data-close>/g, 'data-close="">'))}`,
    Vue: put(`pwa-${tag}`, [...attrs, event && `@pwa-${event}="(event) => ${does}"`], `pwa-${tag}`, inside),
    Svelte: put(`pwa-${tag}`, [...attrs, event && `onpwa-${event}={(event) => ${does}}`], `pwa-${tag}`, inside),
  };
}

const gallery = $('#gallery');
let group = '';
for (const part of PARTS) {
  if (part.group !== group) { group = part.group; gallery.append(make(`<h3 class="group">${group}</h3>`)); }
  const code = { ...(part.raw ?? codeFor(part.code)), Install: `npx shadcn@latest add pwalive/pwa-ui/${part.id}` };
  gallery.append(make(`<article class="part" id="${part.id}"><div class="about"><h3>${mark(part)}${part.title}</h3><p>${part.text}</p>
    ${part.picks ? `<div class="pick" role="group" aria-label="Preview">${part.picks.map(([label], index) => `<button type="button" aria-pressed="${!index}">${label}</button>`).join('')}</div>` : ''}
    <div class="tabs"><div role="tablist" aria-label="Code">${Object.keys(code).map((key, index) => `<button type="button" role="tab" aria-selected="${!index}">${key}</button>`).join('')}<button type="button" class="copy">Copy</button></div><pre tabindex="0"><code></code></pre></div></div>
    <div class="stage"><div class="${part.fit ? 'fit' : 'mid'}"></div></div></article>`));
  const card = $(`#${part.id}`);
  const draw = (index) => { const x = part.picks?.[index][1] ?? ''; $('.stage > div', card).replaceChildren(make(part.preview(typeof x === 'function' ? x() : x))); };
  const show = (key) => { $('code', card).textContent = code[key]; card.dataset.code = key; };
  draw(0); show(Object.keys(code)[0]);
  all('.pick button', card).forEach((button, index) => button.addEventListener('click', () => { press(all('.pick button', card), button); draw(index); }));
  all('[role="tab"]', card).forEach((button) => button.addEventListener('click', () => { all('[role="tab"]', card).forEach((other) => other.setAttribute('aria-selected', String(other === button))); show(button.textContent); }));
  $('.copy', card).addEventListener('click', () => copy(code[card.dataset.code]));
}

// ---------------------------------------------------------------- all parts at a glance, and where you are

const LINKS = GROUPS.map((name) => `<section><h3>${name}</h3><div>${PARTS.filter((part) => part.group === name).map((part) => `<a href="#${part.id}">${mark(part)}<span>${part.title}</span></a>`).join('')}</div></section>`).join('');
const list = $('#list');
const here = $('#here');
list.append(make(LINKS));
let now = '';
function follow() {
  let id = PARTS[0].id;
  for (const part of all('.part')) if (part.getBoundingClientRect().top < 200) id = part.id;
  if (id === now) return;
  now = id;
  const part = PARTS.find((item) => item.id === id);
  $('b', here).replaceChildren(make(`${mark(part)}<span>${part.title}</span>`));
  all('.list a').forEach((link) => { if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
  const link = $('[aria-current]', list);
  if (list.scrollHeight > list.clientHeight) list.scrollTop = link.offsetTop - list.clientHeight / 2;
}
let waits = false;
addEventListener('scroll', () => { if (waits) return; waits = true; requestAnimationFrame(() => { waits = false; follow(); }); }, { passive: true });
follow();
here.addEventListener('click', () => {
  if (!$('#all-parts')) {
    document.body.append(make(`<pwa-sheet id="all-parts" heading="All Parts"><nav class="list" aria-label="All Parts">${LINKS}</nav></pwa-sheet>`));
    // First the window closes, then the page moves.
    $('#all-parts').addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link) return;
      event.preventDefault();
      $('#all-parts').addEventListener('pwa-closed', () => { location.hash = ''; location.hash = link.hash; }, { once: true });
      $('#all-parts').hide();
    });
    now = '';
    follow();
  }
  $('#all-parts').show();
});
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();          // the parts were not there yet

function press(list, button) { list.forEach((other) => other.setAttribute('aria-pressed', String(other === button))); }
async function copy(words) { try { await navigator.clipboard.writeText(words); toast('Copied', { kind: 'good', duration: 1800 }); } catch { toast('Copying is blocked here. Please select the text.', { kind: 'bad' }); } }
all('[data-copy]').forEach((button) => button.addEventListener('click', () => copy(button.dataset.copy)));

const say = { good: ['Order saved'], undo: ['Photo deleted'], bad: ['The photo is too large'] };
document.addEventListener('click', (event) => {
  const run = event.target.closest('[data-run]')?.dataset.run;
  if (run === 'toast-good') toast(say.good[0], { kind: 'good' });
  if (run === 'toast-undo') toast(say.undo[0], { action: { label: 'Undo', run: () => toast('The photo is back', { kind: 'good' }) } });
  if (run === 'toast-bad') toast(say.bad[0], { kind: 'bad' });
  const row = event.target.closest('pwa-swipe-row');
  if (run === 'row-done') toast('Done', { kind: 'good', duration: 1800 });
  if (run === 'row-later') toast('Moved to tomorrow', { duration: 1800 });
  if (run === 'row-delete') { row.hidden = true; toast('Plant deleted', { action: { label: 'Undo', run: () => { row.hidden = false; } } }); }
  if (run === 'sheet') {
    if (!$('#demo-sheet')) document.body.append(make('<pwa-sheet id="demo-sheet" heading="Filter"><div class="filters"><label><input type="checkbox" checked>In stock</label><label><input type="checkbox">On sale</label><label><input type="checkbox" checked>Ships today</label></div><button type="button" class="demo-button" data-close>Show 24 Results</button></pwa-sheet>'));
    $('#demo-sheet').show();
  }
  if (run === 'refresh') {
    let pull = $('#demo-pull');
    if (!pull) { document.body.append(make('<pwa-pull-refresh id="demo-pull"></pwa-pull-refresh>')); pull = $('#demo-pull'); pull.addEventListener('pwa-refresh', (e) => e.detail.until(new Promise((done) => { setTimeout(done, 1200); }))); }
    requestAnimationFrame(() => pull.refresh());
  }
  if (event.target.closest('a[href="#phone"], .mini a')) event.preventDefault();
});

document.addEventListener('submit', (event) => { if (!event.target.matches('.demo-form')) return; event.preventDefault(); event.target.closest('pwa-draft-keeper').clear(); event.target.reset(); toast('Sent. The draft is gone.', { kind: 'good' }); });

// ---------------------------------------------------------------- the phone

const over = $('#phone-over');
const SCENES = {
  install: () => over.append(make(`<pwa-install-prompt inline way="prompt" ${LEAFY} text="Care reminders on your home screen, also without a connection."></pwa-install-prompt>`)),
  iphone: () => over.append(make(`<pwa-install-prompt inline way="ios-safari" ${LEAFY} text="Care reminders on your home screen, also without a connection."></pwa-install-prompt>`)),
  offline: () => { $('#phone-offline').append(make(`<pwa-offline-bar inline state="offline" updated="${new Date(Date.now() - 6e5).toISOString()}"></pwa-offline-bar>`)); sync('waiting', 2); },
  update: () => over.append(make('<pwa-update-toast inline state="ready" notes="#update-toast"></pwa-update-toast>')),
  push: () => over.append(make('<pwa-push-prompt state="off" heading="Remind You to Water?" text="One message on the days your plants are thirsty." topics="water:Watering,tips:Tips"></pwa-push-prompt>')),
  toast: () => { sync('failed'); over.append(make('<pwa-offline-bar inline state="online"></pwa-offline-bar>')); setTimeout(() => { if ($('[data-scene="toast"]').getAttribute('aria-pressed') === 'true') sync('saving'); }, 1400); setTimeout(() => { if ($('[data-scene="toast"]').getAttribute('aria-pressed') === 'true') sync('saved'); }, 2800); },
};
function sync(state, pending = 0) { const part = $('#phone-sync'); part.setAttribute('state', state); part.setAttribute('pending', String(pending)); }
all('[data-scene]').forEach((button) => button.addEventListener('click', () => scene(button.dataset.scene)));
function scene(id) { press(all('[data-scene]'), $(`[data-scene="${id}"]`)); over.replaceChildren(); $('#phone-offline').replaceChildren(); sync('saved'); SCENES[id](); }
scene('install');

// ---------------------------------------------------------------- language, color, corners

const NAMES = { en: 'English', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', ja: '日本語', hi: 'हिन्दी', ru: 'Русский', ko: '한국어', id: 'Bahasa Indonesia', zh: '中文' };
$('#language').append(...Object.entries(NAMES).map(([id, label]) => new Option(label, id)));
$('#language').addEventListener('change', (event) => {
  language = event.target.value;
  all('#gallery .stage').forEach((stage) => { stage.lang = language; });
  addTexts('en', {});                                                               // tells every part to draw again
});
const COLORS = { blue: '#1d4ed8', green: '#14532d', violet: '#6d28d9', red: '#be123c', orange: '#c2410c', black: '#18181b' };
for (const [id, color] of Object.entries(COLORS)) {
  const button = make(`<button type="button" class="c-${id}" aria-label="${id[0].toUpperCase()}${id.slice(1)}" aria-pressed="${id === 'blue'}"></button>`).firstElementChild;
  button.addEventListener('click', () => { press(all('.colors button'), button); gallery.style.setProperty('--pwa-accent', color); gallery.style.setProperty('--pwa-link', color); });
  $('.colors').append(button);
}
$('#radius').addEventListener('input', (event) => gallery.style.setProperty('--pwa-radius', `${event.target.value}px`));

