/* Reads the page's own manifest, so that names, icons and screenshots are written only once. */
import { allowDirectInstall, createStore } from './core';

export interface AppInfo { name: string; icon: string; /** Where the app starts. */ start: string; description: string; screenshots: { src: string; label: string; wide: boolean }[] }
export const appStore = createStore<{ info: AppInfo | null }>({ info: null });
let asked = false;

interface Picture { src: string; sizes?: string; purpose?: string; label?: string; form_factor?: string }
const size = (item: Picture) => item.sizes === 'any' ? 512 : Number.parseInt(item.sizes ?? '', 10) || 0;

export async function readManifest() {
  if (asked) return;
  asked = true;
  const link = document.querySelector<HTMLLinkElement>('link[rel~="manifest"]');
  const touch = document.querySelector<HTMLLinkElement>('link[rel~="apple-touch-icon"]')?.href ?? '';
  let info: AppInfo = { name: document.querySelector<HTMLMetaElement>('meta[name="application-name"],meta[name="apple-mobile-web-app-title"]')?.content || document.title, icon: touch, start: '', description: '', screenshots: [] };
  try {
    if (link) {
      const file = await (await fetch(link.href, { credentials: link.crossOrigin === 'use-credentials' ? 'include' : 'same-origin' })).json() as { id?: string; start_url?: string; name?: string; short_name?: string; description?: string; icons?: Picture[]; screenshots?: Picture[] };
      const at = (src: string) => new URL(src, link.href).href;
      if (file.id && new URL(file.id, at(file.start_url ?? '')).origin === location.origin) allowDirectInstall();
      const icons = (file.icons ?? []).filter((item) => !item.purpose || item.purpose.includes('any')).sort((a, b) => size(a) - size(b));
      const best = icons.find((item) => size(item) >= 128) ?? icons.at(-1);
      info = { name: file.short_name || file.name || info.name, icon: best ? at(best.src) : info.icon, start: file.start_url ? at(file.start_url) : '', description: file.description ?? '',
        screenshots: (file.screenshots ?? []).map((item) => ({ src: at(item.src), label: item.label ?? '', wide: item.form_factor === 'wide' })) };
    }
  } catch { /* no manifest, or a broken one: the page title is enough */ }
  appStore.set({ info });
}
