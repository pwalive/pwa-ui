/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon,
  takeStage
} from "./chunk-V7Y6GA67.js";
import {
  applyUpdate,
  updateStore,
  watchUpdates
} from "./chunk-QVWCE453.js";

// src/elements/update-toast.ts
var UpdateToast = class extends PwaElement {
  static css = `:host{display:block}
.box{display:flex;gap:14px;align-items:flex-start;padding:16px}.box>div{flex:1;min-width:0}.box p{margin-top:2px}.row{margin-top:12px}
.float{position:fixed;z-index:var(--pwa-layer,1000);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));max-width:420px;margin-inline:auto;animation:up .35s cubic-bezier(.2,.9,.3,1)}
@media (min-width:640px){.float{margin-inline-end:0}}a{color:var(--_link)}`;
  static observedAttributes = ["heading", "text", "button", "notes", "notes-label", "inline", "state", "theme"];
  stores = [updateStore];
  later = false;
  told = false;
  connected() {
    if (!this.hasAttribute("state")) void watchUpdates();
  }
  html() {
    const state = this.getAttribute("state") ?? updateStore.get().state;
    const inline = this.hasAttribute("inline");
    const wants = state !== "none" && !this.later;
    if (!(inline ? wants : takeStage(this, wants ? 3 : 0))) return "";
    const reload = state === "reload";
    const working = state === "working";
    const notes = this.getAttribute("notes");
    return `<section class="card box${inline ? "" : " float"}" role="status"><span class="mark">${icon(working ? "refresh" : "sparkles").replace('class="i"', `class="i${working ? " spin" : ""}"`)}</span><div>
<h2>${reload ? this.t("update_reload_title") : this.word("heading", "update_title")}</h2><p>${reload ? this.t("update_reload_text") : this.word("text", "update_text")}${notes ? ` <a href="${this.word("notes", "close")}">${this.word("notes-label", "update_notes")}</a>` : ""}</p>
<div class="row"><button type="button" class="b" data-do="start"${working ? " disabled" : ""}>${working ? this.t("update_working") : reload ? this.t("update_reload") : this.word("button", "update_button")}</button>${working ? "" : `<button type="button" class="b bare" data-do="later">${this.t("not_now")}</button>`}</div></div></section>`;
  }
  drawn() {
    if (!this.told && this.root.firstChild) {
      this.told = true;
      this.send("update-shown");
    }
  }
  act(name) {
    if (name === "later") {
      this.later = true;
      this.send("update-later");
      this.update();
      return;
    }
    if (this.send("update-accepted") && !this.hasAttribute("state")) applyUpdate();
  }
};
define("pwa-update-toast", UpdateToast);

export {
  UpdateToast
};
