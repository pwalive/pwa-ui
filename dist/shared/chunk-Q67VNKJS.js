/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  allowDirectInstall,
  createStore
} from "./chunk-QVWCE453.js";

// src/manifest.ts
var appStore = createStore({ info: null });
var asked = false;
var size = (item) => item.sizes === "any" ? 512 : Number.parseInt(item.sizes ?? "", 10) || 0;
async function readManifest() {
  if (asked) return;
  asked = true;
  const link = document.querySelector('link[rel~="manifest"]');
  const touch = document.querySelector('link[rel~="apple-touch-icon"]')?.href ?? "";
  let info = { name: document.querySelector('meta[name="application-name"],meta[name="apple-mobile-web-app-title"]')?.content || document.title, icon: touch, start: "", description: "", screenshots: [] };
  try {
    if (link) {
      const file = await (await fetch(link.href, { credentials: link.crossOrigin === "use-credentials" ? "include" : "same-origin" })).json();
      const at = (src) => new URL(src, link.href).href;
      if (file.id && new URL(file.id, at(file.start_url ?? "")).origin === location.origin) allowDirectInstall();
      const icons = (file.icons ?? []).filter((item) => !item.purpose || item.purpose.includes("any")).sort((a, b) => size(a) - size(b));
      const best = icons.find((item) => size(item) >= 128) ?? icons.at(-1);
      info = {
        name: file.short_name || file.name || info.name,
        icon: best ? at(best.src) : info.icon,
        start: file.start_url ? at(file.start_url) : "",
        description: file.description ?? "",
        screenshots: (file.screenshots ?? []).map((item) => ({ src: at(item.src), label: item.label ?? "", wide: item.form_factor === "wide" }))
      };
    }
  } catch {
  }
  appStore.set({ info });
}

export {
  appStore,
  readManifest
};
