/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-XAWP2EPT.js";
import {
  checkConnection,
  networkStore
} from "./chunk-B5RFYC32.js";

// src/elements/offline-bar.ts
var OfflineBar = class extends PwaElement {
  static css = `:host{display:block}
.bar{display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;padding:8px 16px;background:#1e293b;color:#fff;font-size:14.5px;font-weight:550;text-align:center}
.bar .i{width:19px;height:19px}.bar.on{background:#166534}
.bar button{min-height:32px;padding:3px 12px;border:1px solid rgb(255 255 255/.45);border-radius:99px;background:transparent;font-size:13.5px;font-weight:600}.bar button:hover{background:rgb(255 255 255/.14)}
.float{position:fixed;z-index:calc(var(--pwa-layer,1000) + 1);inset-inline:0}
.top{top:0;padding-top:calc(8px + env(safe-area-inset-top));animation:down .3s}.bottom{bottom:var(--pwa-tab-bar-height,0px);padding-bottom:calc(8px + max(0px,env(safe-area-inset-bottom) - var(--pwa-tab-bar-height,0px)));animation:up .3s}
:host([inline]) .bar{border-radius:var(--_radius)}`;
  static observedAttributes = ["position", "updated", "inline", "state", "theme"];
  stores = [networkStore];
  timer = 0;
  wasOffline = false;
  back = false;
  stop = () => {
  };
  busy = false;
  connected() {
    this.wasOffline = !networkStore.get().online;
    this.stop = networkStore.subscribe(() => {
      const { online } = networkStore.get();
      if (this.hasAttribute("state")) return;
      clearTimeout(this.timer);
      this.back = online && this.wasOffline;
      if (this.back) this.timer = window.setTimeout(() => {
        this.back = false;
        this.update();
      }, 3e3);
      this.wasOffline = !online;
      this.send(online ? "online" : "offline");
    });
    if (this.getAttribute("check-url") && navigator.onLine) void checkConnection(this.getAttribute("check-url"));
  }
  disconnected() {
    this.stop();
    clearTimeout(this.timer);
  }
  html() {
    const state = this.getAttribute("state");
    const offline = state ? state === "offline" : !networkStore.get().online;
    const on = state ? state === "online" : this.back;
    const inside = !offline && !on ? "" : this.bar(offline);
    return `<div role="status">${inside}</div>`;
  }
  bar(offline) {
    const place = this.hasAttribute("inline") ? "" : ` float ${this.getAttribute("position") === "bottom" ? "bottom" : "top"}`;
    if (!offline) return `<div class="bar on${place}">${icon("check")}<span>${this.t("online")}</span></div>`;
    const updated = new Date(this.getAttribute("updated") ?? "");
    const today = updated.toDateString() === (/* @__PURE__ */ new Date()).toDateString();
    const time = Number.isNaN(+updated) ? "" : updated.toLocaleString(this.language, today ? { timeStyle: "short" } : { dateStyle: "medium", timeStyle: "short" });
    return `<div class="bar${place}">${icon("offline")}<span>${time ? this.t("offline_since", { time }) : this.t("offline")}</span>${this.hasAttribute("check-url") ? `<button type="button" data-do="retry">${this.t("retry")}</button>` : ""}</div>`;
  }
  async act() {
    if (this.busy) return;
    this.busy = true;
    await checkConnection(this.getAttribute("check-url"));
    this.busy = false;
  }
};
define("pwa-offline-bar", OfflineBar);

export {
  OfflineBar
};
