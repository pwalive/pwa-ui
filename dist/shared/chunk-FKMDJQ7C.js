/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-V7Y6GA67.js";
import {
  share
} from "./chunk-QVWCE453.js";

// src/elements/share-button.ts
var ShareButton = class extends PwaElement {
  static css = ":host{display:inline-block}.round{width:44px;padding:0;border-radius:50%}";
  static observedAttributes = ["url", "heading", "text", "label", "icon-only", "quiet", "theme"];
  said = null;
  timer = 0;
  html() {
    const small = this.hasAttribute("icon-only");
    const label = this.said ? this.t(this.said) : this.word("label", "share");
    return `<button type="button" class="b${this.hasAttribute("quiet") ? " quiet" : ""}${small ? " round" : ""}" data-do="share"${small ? ` aria-label="${label}" title="${label}"` : ""}>${icon(this.said === "copied" ? "check" : "share")}${small ? "" : `<span>${label}</span>`}</button><span class="sr" role="status">${this.said ? label : ""}</span>`;
  }
  async act() {
    const { title, text, url } = { title: this.getAttribute("heading") ?? document.title, text: this.getAttribute("text") ?? void 0, url: this.getAttribute("url") ?? void 0 };
    const answer = await share({ title, ...text ? { text } : {}, ...url ? { url } : {} });
    if (answer === "shared" || answer === "copied") this.send("share", answer);
    if (answer !== "copied" && answer !== "failed") return;
    this.said = answer === "copied" ? "copied" : "copy_failed";
    this.update();
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.said = null;
      this.update();
    }, 2500);
  }
};
define("pwa-share-button", ShareButton);

export {
  ShareButton
};
