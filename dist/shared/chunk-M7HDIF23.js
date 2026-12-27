/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  closeDialog,
  dialogCss,
  dialogHtml,
  openDialog
} from "./chunk-F6VTD7P5.js";
import {
  PwaElement,
  define,
  esc,
  icon,
  takeStage
} from "./chunk-XAWP2EPT.js";
import {
  createStore,
  detectDevice,
  install,
  installStore,
  memory,
  offerInstallMyself
} from "./chunk-B5RFYC32.js";

// src/manifest.ts
var appStore = createStore({ info: null });
var asked = false;
var size = (item) => item.sizes === "any" ? 512 : Number.parseInt(item.sizes ?? "", 10) || 0;
async function readManifest() {
  if (asked) return;
  asked = true;
  const link = document.querySelector('link[rel~="manifest"]');
  const touch = document.querySelector('link[rel~="apple-touch-icon"]')?.href ?? "";
  let info = { name: document.querySelector('meta[name="application-name"],meta[name="apple-mobile-web-app-title"]')?.content || document.title, icon: touch, description: "", screenshots: [] };
  try {
    if (link) {
      const file = await (await fetch(link.href, { credentials: link.crossOrigin === "use-credentials" ? "include" : "same-origin" })).json();
      const at = (src) => new URL(src, link.href).href;
      const icons = (file.icons ?? []).filter((item) => !item.purpose || item.purpose.includes("any")).sort((a, b) => size(a) - size(b));
      const best = icons.find((item) => size(item) >= 128) ?? icons.at(-1);
      info = {
        name: file.short_name || file.name || info.name,
        icon: best ? at(best.src) : info.icon,
        description: file.description ?? "",
        screenshots: (file.screenshots ?? []).map((item) => ({ src: at(item.src), label: item.label ?? "", wide: item.form_factor === "wide" }))
      };
    }
  } catch {
  }
  appStore.set({ info });
}

// src/elements/install-prompt.ts
offerInstallMyself();
var STEPS = {
  "ios-safari": [["share", "step_ios_share"], ["add", "step_ios_add"], ["check", "step_ios_confirm"]],
  "ios-other": [["share", "step_ios_other"], ["add", "step_ios_add"], ["check", "step_ios_confirm"]],
  "mac-safari": [["menu", "step_mac_file"], ["dock", "step_mac_dock"], ["check", "step_mac_confirm"]],
  "android-menu": [["more", "step_android_menu"], ["phone", "step_android_add"], ["check", "step_android_confirm"]],
  "firefox-windows": [["window", "step_firefox_bar"], ["check", "step_firefox_confirm"]],
  "open-browser": [["more", "open_step_menu"], ["compass", "open_step_browser"]]
};
var InstallPrompt = class extends PwaElement {
  static css = `${dialogCss}
:host{display:block}
.float{position:fixed;z-index:var(--pwa-layer,1000);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));max-width:420px;margin-inline:auto;animation:up .35s cubic-bezier(.2,.9,.3,1)}
@media (min-width:640px){.float.card{margin-inline-end:0}}
.offer{padding:18px}.top{display:flex;gap:14px;align-items:flex-start}.top>div{flex:1;min-width:0}.top p{margin-top:3px}
.app{width:56px;height:56px;flex:none;border-radius:13px;object-fit:cover;background:var(--_pale);box-shadow:0 0 0 1px rgb(0 0 0/.06)}.letter{display:grid;place-items:center;font-size:26px;font-weight:700;background:var(--_accent);color:var(--_on-accent)}
.offer .row{margin-top:16px}
.banner{display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px}.banner .app{width:42px;height:42px;border-radius:10px}.banner>div{flex:1;min-width:0}.banner h2{font-size:15px}.banner p{font-size:13.5px;line-height:1.35}
.float.banner{max-width:640px}
.head{display:flex;gap:16px;align-items:center;padding:6px 44px 0 0}.head .app{width:68px;height:68px;border-radius:16px}.head h2{font-size:21px}.head p{font-size:14px;margin-top:2px}
.shots{display:flex;gap:10px;overflow:auto;margin:20px -22px 0;padding:0 22px 4px;scroll-snap-type:x proximity;scrollbar-width:none}.shots img{height:300px;max-width:80%;border-radius:14px;border:1px solid var(--_line);scroll-snap-align:center;object-fit:cover}
.about{margin-top:16px}
.steps{list-style:none;margin-top:20px;display:grid;gap:10px}.steps li{display:flex;gap:14px;align-items:center;padding:12px 14px;border-radius:calc(var(--_radius)*.8);background:var(--_pale);font-size:15.5px;font-weight:500}
.steps .mark{background:var(--_bg);width:40px;height:40px;box-shadow:0 0 0 1px var(--_line)}
.panel .row{margin-top:22px}
`;
  static observedAttributes = ["layout", "name", "icon", "heading", "text", "button", "manual", "inline", "way", "theme", "snooze-days"];
  stores = [installStore, appStore];
  open = false;
  ripe = false;
  told = false;
  timer = 0;
  connected() {
    void readManifest();
    const visits = this.number("after-visits", 1);
    if (visits > 1) {
      let count = Number(memory.read("visits") || 0);
      try {
        if (!sessionStorage.getItem("pwa-ui:visit")) {
          sessionStorage.setItem("pwa-ui:visit", "1");
          count += 1;
          memory.write("visits", String(count));
        }
      } catch {
      }
      if (count < visits) return;
    }
    this.timer = window.setTimeout(() => {
      this.ripe = true;
      this.update();
    }, this.number("delay", 0) * 1e3);
  }
  disconnected() {
    clearTimeout(this.timer);
  }
  /** How this visitor installs. The attribute `way` shows another browser's steps, for previews. */
  get method() {
    return this.getAttribute("way") ?? installStore.get().way;
  }
  /** Opens the window with the steps or the install button. */
  show() {
    if (this.method === "none") return;
    this.open = true;
    this.update();
  }
  /** Closes everything. */
  hide() {
    closeDialog(this.root);
  }
  html() {
    const { installed } = installStore.get();
    const inline = this.hasAttribute("inline");
    const preview = this.hasAttribute("way");
    const wants = !this.hasAttribute("manual") && !this.open && this.method !== "none" && (inline || this.ripe) && (preview || !installed && this.method !== "open-browser" && !memory.snoozed("install"));
    const visible = inline ? wants : takeStage(this, wants ? 1 : 0);
    return (visible ? this.offer(inline) : "") + (this.open ? this.window() : "");
  }
  drawn() {
    if (this.open) openDialog(this.root, () => {
      this.open = false;
      this.update();
      this.send("closed");
    });
    if (this.root.querySelector(".offer,.banner") && !this.told) {
      this.told = true;
      this.send("install-shown", { way: this.method });
    }
  }
  get app() {
    const info = appStore.get().info;
    return { name: this.getAttribute("name") ?? info?.name ?? "", icon: this.getAttribute("icon") ?? info?.icon ?? "", description: info?.description ?? "", screenshots: info?.screenshots ?? [] };
  }
  picture() {
    const { icon: src, name } = this.app;
    return src ? `<img class="app" src="${esc(src)}" alt="">` : `<span class="app letter" aria-hidden="true">${esc([...name][0] ?? "")}</span>`;
  }
  actionLabel() {
    return this.word("button", this.method === "prompt" ? "install_button" : "install_how");
  }
  offer(inline) {
    const title = this.word("heading", "install_title", { name: this.app.name });
    const words = this.word("text", "install_text");
    if (this.getAttribute("layout") === "banner") {
      return `<section class="card banner${inline ? "" : " float"}" aria-label="${title}">${this.picture()}<div><h2>${title}</h2><p>${words}</p></div><button type="button" class="b" data-do="install">${this.actionLabel()}</button><button type="button" class="x" data-do="later" aria-label="${this.t("close")}">${icon("close")}</button></section>`;
    }
    return `<section class="card offer${inline ? "" : " float"}" aria-label="${title}"><div class="top">${this.picture()}<div><h2>${title}</h2><p>${words}</p></div></div><div class="row"><button type="button" class="b" data-do="install">${icon("download")}${this.actionLabel()}</button><button type="button" class="b bare" data-do="later">${this.t("not_now")}</button></div></section>`;
  }
  window() {
    const { name, description, screenshots } = this.app;
    const way = this.method;
    const steps = STEPS[way];
    const outside = way === "open-browser";
    const title = outside ? this.t("open_title") : this.word("heading", "install_title", { name });
    const { inApp } = detectDevice();
    const line = outside ? inApp && inApp !== "app" ? this.t("open_text", { app: inApp }) : this.t("open_text_any") : this.t("install_free");
    const shots = screenshots.filter((shot) => shot.wide === innerWidth > innerHeight).slice(0, 5);
    return dialogHtml(`<div class="head">${this.picture()}<div><h2>${title}</h2><p>${line}</p></div></div>
${!steps && shots.length ? `<div class="shots" tabindex="0" role="group" aria-label="${esc(name)}">${shots.map((shot) => `<img src="${esc(shot.src)}" alt="${esc(shot.label)}">`).join("")}</div>` : ""}
${steps ? `<ol class="steps">${steps.map(([picture, key]) => `<li><span class="mark">${icon(picture)}</span><span>${this.t(key)}</span></li>`).join("")}</ol>` : `<p class="about">${this.hasAttribute("text") ? this.word("text", "install_text") : esc(description) || this.t("install_text")}</p>`}
<div class="row">${way === "prompt" ? `<button type="button" class="b" data-do="install">${icon("download")}${this.actionLabel()}</button>` : outside ? `<button type="button" class="b" data-do="copy">${icon("link")}<span aria-live="polite">${this.t("open_copy")}</span></button>` : `<button type="button" class="b" data-do="close">${this.t("got_it")}</button>`}</div>`, { close: this.t("close"), name: title });
  }
  async act(name, button) {
    if (name === "close") {
      this.hide();
      return;
    }
    if (name === "copy") {
      let done = false;
      try {
        await navigator.clipboard.writeText(location.href);
        done = true;
      } catch {
      }
      button.querySelector("span").textContent = this.plain(done ? "copied" : "copy_failed");
      return;
    }
    if (name === "later") {
      this.later();
      return;
    }
    if (this.method !== "prompt") {
      this.show();
      return;
    }
    const answer = await install();
    if (this.open) this.hide();
    if (answer === "accepted") this.send("install-accepted");
    else if (answer === "dismissed") this.later();
  }
  later() {
    memory.snooze("install", this.number("snooze-days", 14));
    this.send("install-dismissed");
    this.update();
  }
};
define("pwa-install-prompt", InstallPrompt);

export {
  InstallPrompt
};
