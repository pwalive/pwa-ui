// Makes the folder site/: the demo as a website of its own, for https://pwalive.github.io/pwa-ui/.
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CSP } from './demo.mjs';

export const ADDRESS = 'https://pwalive.github.io/pwa-ui/';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TITLE = 'PWA UI: Ready-Made App Parts for the Web';
const HEAD = `<meta http-equiv="Content-Security-Policy" content="${CSP}">
<link rel="canonical" href="${ADDRESS}">
<meta property="og:type" content="website">
<meta property="og:url" content="${ADDRESS}">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="Try 16 free parts in your browser: install prompt, update message, offline bar and more.">
<meta property="og:image" content="${ADDRESS}img/social-preview.png">
<meta name="twitter:card" content="summary_large_image">`;

export function site(out = join(root, 'site')) {
  rmSync(out, { recursive: true, force: true });
  cpSync(join(root, 'demo'), out, { recursive: true });
  cpSync(join(root, 'dist/pwa-ui.min.js'), join(out, 'pwa-ui.min.js'));
  cpSync(join(root, 'docs/images/social-preview.png'), join(out, 'img/social-preview.png'));
  const change = (file, from, to) => {
    const text = readFileSync(join(out, file), 'utf8');
    if (!text.includes(from)) throw new Error(`${file} has no ${from}`);
    writeFileSync(join(out, file), text.replace(from, () => to));
  };
  change('demo.js', '../dist/pwa-ui.min.js', './pwa-ui.min.js');
  change('sw.js', '../dist/pwa-ui.min.js', 'pwa-ui.min.js');
  change('index.html', '<meta charset="utf-8">', `<meta charset="utf-8">\n${HEAD}`);
  // A new name for every change, so that people who were here before get the update message.
  const hash = createHash('sha256');
  for (const file of ['index.html', 'demo.css', 'demo.js', 'pwa-ui.min.js', 'manifest.webmanifest', 'sw.js']) hash.update(readFileSync(join(out, file)));
  change('sw.js', 'pwa-ui-demo-1', `pwa-ui-demo-${hash.digest('hex').slice(0, 10)}`);
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) console.log(`Made ${site()}`);
