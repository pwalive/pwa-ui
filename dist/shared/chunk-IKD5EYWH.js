/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  closeDialog,
  dialogCss,
  openDialog
} from "./chunk-GH5UUJ6J.js";
import {
  PwaElement,
  define,
  icon
} from "./chunk-V7Y6GA67.js";

// src/elements/sheet.ts
var Sheet = class extends PwaElement {
  static css = `${dialogCss}:host{display:contents}h2{font-size:20px;padding-inline-end:40px;margin-bottom:12px}`;
  static observedAttributes = ["heading", "open", "theme"];
  inside = (event) => {
    if (event.target.closest("[data-close]")) this.hide();
  };
  connected() {
    this.addEventListener("click", this.inside);
  }
  disconnected() {
    this.removeEventListener("click", this.inside);
  }
  show() {
    this.setAttribute("open", "");
  }
  hide() {
    closeDialog(this.root);
  }
  html() {
    if (!this.hasAttribute("open")) return "";
    const name = this.word("heading", "menu");
    return `<dialog aria-label="${name}"><div class="panel" tabindex="-1" autofocus><div class="grip"></div><button type="button" class="x" data-do="close" aria-label="${this.t("close")}">${icon("close")}</button><div class="body">${this.hasAttribute("heading") ? `<h2>${name}</h2>` : ""}<slot></slot></div></div></dialog>`;
  }
  drawn() {
    if (!this.hasAttribute("open")) return;
    openDialog(this.root, () => {
      this.removeAttribute("open");
      this.send("closed");
    });
    this.send("opened");
  }
  act() {
    this.hide();
  }
};
define("pwa-sheet", Sheet);

export {
  Sheet
};
