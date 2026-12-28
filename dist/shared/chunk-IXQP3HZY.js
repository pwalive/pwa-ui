/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  appStore,
  readManifest
} from "./chunk-Q67VNKJS.js";
import {
  closeDialog,
  dialogCss,
  dialogHtml,
  openDialog
} from "./chunk-GH5UUJ6J.js";
import {
  PwaElement,
  define,
  esc,
  icon,
  isIcon,
  takeStage
} from "./chunk-V7Y6GA67.js";
import {
  memory
} from "./chunk-QVWCE453.js";

// src/elements/whats-new.ts
var WhatsNew = class extends PwaElement {
  static css = `${dialogCss}:host{display:block}
.box{display:flex;gap:14px;align-items:flex-start;padding:16px}.box>div{flex:1;min-width:0}.box p{margin-top:2px}.row{margin-top:12px}
.float{position:fixed;z-index:var(--pwa-layer,1000);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));max-width:420px;margin-inline:auto;animation:up .35s cubic-bezier(.2,.9,.3,1)}
@media (min-width:640px){.float{margin-inline-end:0}}
.window h2{font-size:23px;padding-inline-end:40px}.window h3{margin:20px 0 0;font-size:14px;font-weight:600;color:var(--_soft)}.window ul{list-style:none;margin-top:18px;display:grid;gap:18px}.window h3+ul{margin-top:10px}
.window li{display:flex;gap:14px;align-items:flex-start}.window li.big{flex-direction:column;gap:10px}.window li>div{flex:1;min-width:0}.window b{display:block;font-size:16.5px;font-weight:650;overflow-wrap:anywhere}.window li p{margin-top:2px}.window img{width:100%;border-radius:calc(var(--_radius)*.8);border:1px solid var(--_line)}
.own{margin-top:14px}.window .b{width:100%;margin-top:24px}`;
  static observedAttributes = ["version", "src", "heading", "text", "button", "layout", "manual", "inline", "state", "theme"];
  stores = [appStore];
  releases = [];
  open = false;
  fresh = false;
  told = false;
  asked = "";
  connected() {
    void readManifest();
    void this.load();
  }
  attributeChangedCallback() {
    super.attributeChangedCallback();
    if (this.isConnected) void this.load();
  }
  get newest() {
    return this.getAttribute("version") ?? this.releases[0]?.version ?? "";
  }
  async load() {
    const src = this.getAttribute("src") ?? "";
    const wanted = `${src} ${this.getAttribute("version") ?? ""}`;
    if (wanted === this.asked) return;
    this.asked = wanted;
    if (src) {
      try {
        const file = await (await fetch(src)).json();
        this.releases = (Array.isArray(file) ? file : [file]).filter((item) => item?.version && Array.isArray(item.items));
      } catch {
        this.releases = [];
      }
    }
    const seen = memory.read("news");
    if (!this.newest || src && !this.releases.length) return;
    if (seen === null && !this.hasAttribute("state")) {
      memory.write("news", this.newest);
      return;
    }
    this.fresh = seen !== this.newest;
    const place = this.releases.findIndex((item) => item.version === seen);
    if (this.fresh) this.releases = this.releases.slice(0, place > 0 ? Math.min(3, place) : 1);
    if (this.fresh && this.getAttribute("layout") === "window" && !this.hasAttribute("manual") && !this.hasAttribute("inline") && !document.querySelector("dialog:modal")) this.show();
    this.update();
  }
  /** Opens the window. */
  show() {
    this.open = true;
    this.see();
    this.send("news-shown");
    this.update();
  }
  hide() {
    closeDialog(this.root);
  }
  see() {
    if (!this.fresh || this.hasAttribute("state")) return;
    this.fresh = false;
    if (this.newest) memory.write("news", this.newest);
    this.send("news-seen", this.newest);
  }
  html() {
    const inline = this.hasAttribute("inline");
    const wants = (this.fresh || this.hasAttribute("state")) && !this.open && !this.hasAttribute("manual") && this.getAttribute("layout") !== "window";
    const card = inline ? wants : takeStage(this, wants ? 2.5 : 0);
    return (card ? this.card(inline) : "") + (this.open ? this.window() : "");
  }
  card(inline) {
    const name = appStore.get().info?.name ?? "";
    const words = this.newest ? this.t("news_text", { name, version: this.newest }) : "";
    return `<section class="card box${inline ? "" : " float"}" role="status"><span class="mark">${icon("sparkles")}</span><div><h2>${this.word("heading", "news_title")}</h2><p>${this.hasAttribute("text") ? this.word("text", "news_title") : words}</p>
<div class="row"><button type="button" class="b" data-do="show">${this.word("button", "news_button")}</button><button type="button" class="b bare" data-do="later">${this.t("not_now")}</button></div></div></section>`;
  }
  window() {
    const title = this.word("heading", "news_title");
    const shown = this.releases.slice(0, 3);
    const lists = shown.map(({ version, date, items }) => {
      const day = new Date(date ?? "");
      const line = [this.t("version", { version }), Number.isNaN(+day) ? "" : esc(day.toLocaleDateString(this.language, { dateStyle: "medium" }))].filter(Boolean).join(" · ");
      return `${line ? `<h3>${line}</h3>` : ""}<ul>${items.map((item) => `<li${item.image ? ' class="big"' : ""}>${item.image ? `<img src="${esc(new URL(item.image, new URL(this.getAttribute("src") ?? "", location.href)).href)}" alt="">` : `<span class="mark">${icon(item.icon && isIcon(item.icon) ? item.icon : "sparkles")}</span>`}<div><b>${esc(item.title)}</b>${item.text ? `<p>${esc(item.text)}</p>` : ""}</div></li>`).join("")}</ul>`;
    }).join("");
    return dialogHtml(`<div class="window"><h2>${title}</h2>${lists}<div class="own"><slot></slot></div><button type="button" class="b" data-do="close">${this.t("got_it")}</button></div>`, { close: this.t("close"), name: title });
  }
  drawn() {
    if (this.open) openDialog(this.root, () => {
      this.open = false;
      this.update();
      this.send("closed");
    });
    else if (this.root.querySelector(".box") && !this.told) {
      this.told = true;
      this.send("news-shown");
    }
  }
  act(name) {
    if (name === "show") this.show();
    else if (name === "close") this.hide();
    else {
      this.see();
      this.update();
    }
  }
};
define("pwa-whats-new", WhatsNew);

export {
  WhatsNew
};
