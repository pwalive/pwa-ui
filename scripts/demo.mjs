// Shows the demo on http://localhost:4173/demo/ with a strict Content-Security-Policy.
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
export const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'";

// A browser that was here before keeps its copy of the page. A new name after every change tells it to offer the new one.
async function worker(body) {
  const hash = createHash('sha256').update(body);
  for (const name of ['demo/index.html', 'demo/demo.css', 'demo/demo.js', 'demo/news.json', 'demo/manifest.webmanifest', 'dist/pwa-ui.min.js']) hash.update(await readFile(join(root, name)));
  return String(body).replace('pwa-ui-demo-1', `pwa-ui-demo-${hash.digest('hex').slice(0, 10)}`);
}

export function serve(port = 4173, extra = () => null) {
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
    const answer = await extra(path, request);
    if (answer) { response.writeHead(answer.status ?? 200, { 'Cache-Control': 'no-store', ...answer.headers }).end(answer.body); return; }
    if (path === '/') { response.writeHead(302, { Location: '/demo/' }).end(); return; }
    const file = normalize(join(root, path.endsWith('/') ? `${path}index.html` : path));
    try {
      if (!file.startsWith(root) || /node_modules|[\\/]\./.test(file.slice(root.length))) throw new Error('no');
      let body = await readFile(file);
      if (path === '/demo/sw.js') body = await worker(body);
      response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'text/plain', 'Cache-Control': 'no-cache', 'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff' }).end(body);
    } catch { response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); }
  });
  return new Promise((done, failed) => { server.on('error', failed); server.listen(port, '127.0.0.1', () => done(server)); });
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { await serve(Number(process.env.PORT) || 4173); console.log(`Demo: http://localhost:${Number(process.env.PORT) || 4173}/demo/`); }
