/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  esc,
  icon
} from "./chunk-XAWP2EPT.js";
import {
  createStore,
  inBrowser
} from "./chunk-B5RFYC32.js";

// src/elements/toaster.ts
var list = createStore({ items: [] });
var last = 0;
function toast(words, options = {}) {
  if (inBrowser && !document.querySelector("pwa-toaster")) document.body.append(document.createElement("pwa-toaster"));
  const id = last += 1;
  const remove = () => list.set({ items: list.get().items.filter((item) => item.id !== id) });
  list.set({ items: [...list.get().items, { ...options, id, words }].slice(-3) });
  const time = options.duration ?? (options.action ? 8e3 : 4e3);
  if (time) setTimeout(remove, time);
  return remove;
}
var Toaster = class extends PwaElement {
  static css = `:host{display:block}
.list{position:fixed;z-index:calc(var(--pwa-layer,1000) + 2);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none}
.list.top{bottom:auto;top:calc(16px + env(safe-area-inset-top))}
.t{pointer-events:auto;display:flex;align-items:center;gap:10px;max-width:min(440px,100%);min-height:48px;padding:6px 8px 6px 14px;border-radius:calc(var(--_radius)*.8);background:#1b2438;color:#fff;box-shadow:var(--_shadow);font-size:15px}.t.new{animation:up .25s}
.t span{padding-block:6px;overflow-wrap:anywhere}.t>.i{color:#93b4ff}.t.good>.i{color:#7ee2a0}.t.bad>.i{color:#fda4a4}
.t button{min-height:36px;border:0;border-radius:9px;background:transparent;color:#fff}.t .do{padding:4px 12px;background:rgb(255 255 255/.14);font-size:14px;font-weight:600;white-space:nowrap}.t .off{display:grid;place-items:center;width:36px;color:#b8c2d8}.t .off .i{width:18px;height:18px}.t button:hover{background:rgb(255 255 255/.22)}`;
  static observedAttributes = ["position", "theme"];
  stores = [list];
  seen = /* @__PURE__ */ new Set();
  html() {
    const shown = list.get().items.map((item) => `<div class="t ${item.kind ?? "info"}${this.seen.has(item.id) ? "" : " new"}">${icon(item.kind === "good" ? "check" : item.kind === "bad" ? "alert" : "info")}<span>${esc(item.words)}</span>${item.action ? `<button type="button" class="do" data-do="run-${item.id}">${esc(item.action.label)}</button>` : ""}<button type="button" class="off" data-do="off-${item.id}" aria-label="${this.t("close")}">${icon("close")}</button></div>`);
    return `<div class="list ${this.getAttribute("position") === "top" ? "top" : ""}" role="status" aria-live="polite">${shown.join("")}</div>`;
  }
  drawn() {
    this.seen = new Set(list.get().items.map((item) => item.id));
  }
  act(name) {
    const [what, id] = name.split("-");
    const item = list.get().items.find((entry) => entry.id === Number(id));
    list.set({ items: list.get().items.filter((entry) => entry !== item) });
    if (what === "run") item?.action?.run();
  }
};
define("pwa-toaster", Toaster);

export {
  toast,
  Toaster
};
