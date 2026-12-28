// Keeps the demo open without a connection. A new version waits until the visitor says yes.
const NAME = 'pwa-ui-demo-1';
const FILES = ['./', 'demo.css', 'demo.js', '../dist/pwa-ui.min.js', 'manifest.webmanifest', 'news.json', 'img/leafy.svg', 'img/plants.svg', 'img/icon-192.png', 'img/pwa-live-horizontal.svg', 'img/pwa-live-horizontal-dark.svg'];
self.addEventListener('install', (event) => event.waitUntil(caches.open(NAME).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))));
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('pwa-ui-demo-') && name !== NAME) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('message', (event) => { if (event.data?.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  event.respondWith(caches.open(NAME).then(async (cache) => await cache.match(event.request, { ignoreSearch: true }) ?? fetch(event.request)));
});
