/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define
} from "./chunk-XAWP2EPT.js";
import {
  isInstalledApp
} from "./chunk-B5RFYC32.js";

// src/elements/tab-bar.ts
var TabBar = class extends PwaElement {
  static css = `:host{display:block}
nav{display:flex;justify-content:space-around;background:var(--_bg);border-top:1px solid var(--_line);padding:4px 6px calc(4px + env(safe-area-inset-bottom))}
.float{position:fixed;inset-inline:0;bottom:0;z-index:calc(var(--pwa-layer,1000) - 1)}
::slotted(a),::slotted(button){position:relative;flex:1 1 0;min-width:0;max-width:140px;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;border:0;border-radius:12px;background:none;color:var(--_soft)!important;line-height:1.2;font-family:var(--_font);font-size:11.5px;font-weight:600;text-decoration:none!important;text-align:center;-webkit-tap-highlight-color:transparent}
::slotted([aria-current="page"]){color:var(--_link)!important}::slotted(:active){background:var(--_pale)}::slotted(:focus-visible){outline:3px solid var(--_link);outline-offset:-3px}
::slotted([data-badge]:not([data-badge=""]):not([data-badge="0"]))::after{content:attr(data-badge);position:absolute;top:2px;inset-inline-start:calc(50% + 5px);box-sizing:border-box;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#dc2626;color:#fff;font-size:11px;line-height:18px;font-weight:700}
::slotted([data-badge="new"])::after{content:""!important;min-width:9px!important;width:9px;height:9px!important;padding:0!important;top:5px!important}`;
  static observedAttributes = ["label", "only", "max-width", "inline", "theme"];
  again = () => this.update();
  mark = () => {
    const here = location.pathname.replace(/\/$/, "") || "/";
    let best = null;
    const links = [...this.querySelectorAll(":scope > a[href]")];
    for (const link of links) {
      const path = new URL(link.href).pathname.replace(/\/$/, "") || "/";
      if ((here === path || path !== "/" && here.startsWith(`${path}/`)) && (!best || path.length > new URL(best.href).pathname.length)) best = link;
    }
    for (const link of links) if (link === best) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  };
  view = null;
  connected() {
    const width = this.number("max-width", 768);
    this.view = width ? matchMedia(`(max-width: ${width}px)`) : null;
    this.view?.addEventListener("change", this.again);
    window.visualViewport?.addEventListener("resize", this.again);
    if (!this.hasAttribute("manual")) {
      this.mark();
      addEventListener("popstate", this.mark);
      window.navigation?.addEventListener("currententrychange", this.mark);
    }
  }
  disconnected() {
    this.view?.removeEventListener("change", this.again);
    window.visualViewport?.removeEventListener("resize", this.again);
    removeEventListener("popstate", this.mark);
    window.navigation?.removeEventListener("currententrychange", this.mark);
    document.documentElement.style.removeProperty("--pwa-tab-bar-height");
  }
  html() {
    const inline = this.hasAttribute("inline");
    const typing = /^(input|textarea)$/i.test(document.activeElement?.tagName ?? "") && window.visualViewport && innerHeight - window.visualViewport.height > 150;
    const away = !inline && (this.getAttribute("only") === "app" && !isInstalledApp() || this.view && !this.view.matches || typing);
    return `<nav aria-label="${this.word("label", "menu")}"${inline ? "" : ' class="float"'}${away ? " hidden" : ""}><slot></slot></nav>`;
  }
  drawn() {
    if (this.hasAttribute("inline")) return;
    document.documentElement.style.setProperty("--pwa-tab-bar-height", `${this.root.querySelector("nav").offsetHeight}px`);
  }
};
define("pwa-tab-bar", TabBar);

export {
  TabBar
};
