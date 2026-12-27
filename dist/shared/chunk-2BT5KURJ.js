/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-XAWP2EPT.js";
import {
  networkStore,
  syncStore
} from "./chunk-B5RFYC32.js";

// src/elements/sync-status.ts
var SyncStatus = class extends PwaElement {
  static css = `:host{display:inline-block}
.s{display:inline-flex;align-items:center;gap:7px;min-height:32px;padding:4px 12px;border-radius:99px;border:1px solid var(--_line);background:var(--_bg);color:var(--_soft);font-size:14px;font-weight:550}.s .i{width:17px;height:17px}
.saved .i{color:var(--_good)}.failed{color:var(--_bad)}button{border:0;background:none;padding:4px 0;color:var(--_link);font-weight:650;text-decoration:underline;text-underline-offset:3px}`;
  static observedAttributes = ["state", "pending", "quiet", "theme"];
  stores = [syncStore, networkStore];
  html() {
    const own = this.getAttribute("state");
    const { state, pending } = own ? { state: own, pending: this.number("pending", 0) } : syncStore.get();
    if (state === "saved" && this.hasAttribute("quiet")) return '<span role="status"></span>';
    const [picture, words] = state === "saved" ? ["check", this.t("sync_saved")] : state === "saving" ? ["refresh", this.t("sync_saving")] : state === "failed" ? ["alert", this.t("sync_failed")] : ["clock", this.t(pending === 1 ? "sync_waiting_one" : "sync_waiting", { n: pending })];
    return `<span role="status"><span class="s ${state}">${icon(picture).replace('class="i"', `class="i${state === "saving" ? " spin" : ""}"`)}<span>${words}</span>${state === "failed" ? `<button type="button" data-do="retry">${this.t("retry")}</button>` : ""}</span></span>`;
  }
  act() {
    this.send("sync-retry");
  }
};
define("pwa-sync-status", SyncStatus);

export {
  SyncStatus
};
