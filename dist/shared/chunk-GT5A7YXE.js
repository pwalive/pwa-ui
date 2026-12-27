/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-XAWP2EPT.js";
import {
  isInstalledApp
} from "./chunk-B5RFYC32.js";

// src/elements/app-bar.ts
var AppBar = class extends PwaElement {
  static css = `:host{display:block}
header{display:flex;align-items:center;gap:6px;min-height:calc(54px + env(safe-area-inset-top));padding:env(safe-area-inset-top) max(10px,env(safe-area-inset-right)) 0 max(10px,env(safe-area-inset-left));background:var(--_bg);border-bottom:1px solid transparent;transition:border-color .2s}
.stick{position:sticky;top:0;z-index:calc(var(--pwa-layer,1000) - 1)}.moved{border-color:var(--_line)}
:host(:not([inline])){position:sticky;top:0;z-index:calc(var(--pwa-layer,1000) - 1)}
.name{flex:1;min-width:0;padding-inline:6px;font-size:18px;font-weight:650;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--_text)}
.x{color:var(--_text)}:host(:dir(rtl)) .x .i{transform:scaleX(-1)}
@media (display-mode:window-controls-overlay){header{min-height:env(titlebar-area-height,40px);margin-left:env(titlebar-area-x,0);width:env(titlebar-area-width,100%);-webkit-app-region:drag;app-region:drag}.x,::slotted(*){-webkit-app-region:no-drag;app-region:no-drag}.name{font-size:14px}}`;
  static observedAttributes = ["heading", "back", "home", "inline", "theme"];
  scrolled = () => this.root.querySelector("header")?.classList.toggle("moved", scrollY > 4);
  connected() {
    addEventListener("scroll", this.scrolled, { passive: true });
    addEventListener("popstate", this.scrolled);
  }
  disconnected() {
    removeEventListener("scroll", this.scrolled);
    removeEventListener("popstate", this.scrolled);
  }
  get canGoBack() {
    const { navigation } = window;
    return navigation ? navigation.canGoBack : history.length > 1;
  }
  html() {
    const mode = this.getAttribute("back") ?? "auto";
    const home = this.getAttribute("home");
    const atHome = home !== null && new URL(home, location.href).pathname === location.pathname;
    const back = mode === "always" || mode === "auto" && isInstalledApp() && !atHome && (this.canGoBack || home !== null);
    return `<header>${back ? `<button type="button" class="x" data-do="back" aria-label="${this.t("back")}">${icon("back")}</button>` : ""}<slot name="start"></slot><span class="name">${this.word("heading", "menu")}</span><slot name="end"></slot></header>`;
  }
  act() {
    if (!this.send("back")) return;
    if (this.canGoBack) history.back();
    else if (this.hasAttribute("home")) location.href = this.getAttribute("home");
  }
};
define("pwa-app-bar", AppBar);

export {
  AppBar
};
