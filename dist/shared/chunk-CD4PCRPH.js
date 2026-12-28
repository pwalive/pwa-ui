/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  readManifest
} from "./chunk-Q67VNKJS.js";
import {
  PwaElement,
  define,
  icon
} from "./chunk-V7Y6GA67.js";
import {
  install,
  installStore,
  offerInstallMyself
} from "./chunk-QVWCE453.js";

// src/elements/install-button.ts
offerInstallMyself();
async function startInstall(host) {
  const { way = null } = host;
  if (!way || way === "prompt") {
    const answer = await install();
    if (answer !== "unavailable") return answer;
    if (!way && installStore.get().way === "none") return answer;
  }
  let prompt = way ? null : document.querySelector("pwa-install-prompt");
  if (!prompt) {
    prompt = document.createElement("pwa-install-prompt");
    prompt.setAttribute("manual", "");
    prompt.setAttribute("theme", host.look);
    if (way) prompt.setAttribute("way", way);
    prompt.lang = host.language;
    const box = prompt;
    box.addEventListener("pwa-closed", () => box.remove());
    document.body.append(prompt);
  }
  prompt.show();
  return "unavailable";
}
var InstallButton = class extends PwaElement {
  static css = ":host{display:inline-block}.done{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--_good);font-weight:600;font-size:15px}";
  static observedAttributes = ["label", "quiet", "show-installed", "way", "theme"];
  stores = [installStore];
  connected() {
    if (!this.hasAttribute("way")) void readManifest();
  }
  html() {
    const { way, installed, ready, known } = installStore.get();
    const mine = this.getAttribute("way");
    if (installed && !mine) return this.hasAttribute("show-installed") ? `<span class="done">${icon("check")}${this.t("installed")}</span>` : "";
    if ((mine ?? way) === "none") return "";
    const open = !mine && way === "prompt" && known && !ready;
    return `<button type="button" class="b${this.hasAttribute("quiet") ? " quiet" : ""}" data-do="install">${icon(open ? "open" : "download")}${open ? this.t("install_open") : this.word("label", "install_button")}</button>`;
  }
  async act() {
    const { known } = installStore.get();
    const answer = await startInstall({ language: this.language, look: this.look, way: this.getAttribute("way") });
    if (answer === "dismissed") this.send("install-dismissed");
    if (answer === "accepted" && !known) this.send("install-accepted");
  }
};
define("pwa-install-button", InstallButton);

export {
  startInstall,
  InstallButton
};
