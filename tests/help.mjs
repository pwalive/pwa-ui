import assert from 'node:assert/strict';
import { launch } from '../scripts/chrome.mjs';
import { serve } from '../scripts/demo.mjs';

export const pause = (ms) => new Promise((done) => { setTimeout(done, ms); });
export async function until(check, words) { for (let i = 0; i < 60; i += 1) { if (await check().catch(() => false)) return; await pause(80); } assert.fail(`Waited 5 seconds: ${words}`); }

/** A server with `pages` (path: body text), and a browser. */
export async function start(pages = {}, flags) {
  const server = await serve(0, (path, request) => {
    const page = pages[path];
    if (page === undefined) return null;
    if (typeof page === 'function') return page(request);
    return { body: page, headers: { 'Content-Type': path.endsWith('.js') ? 'text/javascript' : path.endsWith('manifest') ? 'application/manifest+json' : 'text/html; charset=utf-8' } };
  });
  const url = `http://localhost:${server.address().port}`;
  const browser = await launch(flags);
  return { url, browser, pages, server, async stop() { await browser.close(); server.closeAllConnections(); server.close(); } };
}
export const page = (body, head = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Test App</title>${head}<script type="module" src="/dist/pwa-ui.min.js"></script></head><body>${body}</body></html>`;

/** Short ways to look inside a part. */
export const inside = (tab, tag) => ({
  text: () => tab.run(`document.querySelector('${tag}').shadowRoot.textContent.replace(/\\s+/g, ' ').trim()`),
  has: (query) => tab.run(`Boolean(document.querySelector('${tag}').shadowRoot.querySelector(${JSON.stringify(query)}))`),
  click: (what) => tab.run(`document.querySelector('${tag}').shadowRoot.querySelector('[data-do="${what}"]').click()`),
});
