/*! PWA UI 1.0.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-XAWP2EPT.js";
import {
  install,
  installStore,
  offerInstallMyself
} from "./chunk-B5RFYC32.js";

// src/elements/install-button.ts
offerInstallMyself();
var InstallButton = class extends PwaElement {
  static css = ":host{display:inline-block}.done{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--_good);font-weight:600;font-size:15px}";
  static observedAttributes = ["label", "quiet", "show-installed", "way", "theme"];
  stores = [installStore];
  html() {
    const { way, installed } = installStore.get();
    const mine = this.getAttribute("way");
    if (installed && !mine) return this.hasAttribute("show-installed") ? `<span class="done">${icon("check")}${this.t("installed")}</span>` : "";
    if ((mine ?? way) === "none") return "";
    return `<button type="button" class="b${this.hasAttribute("quiet") ? " quiet" : ""}" data-do="install">${icon("download")}${this.word("label", "install_button")}</button>`;
  }
  async act() {
    const mine = this.getAttribute("way");
    if (!mine || mine === "prompt") {
      const answer = await install();
      if (answer !== "unavailable") {
        this.send(answer === "accepted" ? "install-accepted" : "install-dismissed");
        return;
      }
    }
    let prompt = mine ? null : document.querySelector("pwa-install-prompt");
    if (!prompt) {
      prompt = document.createElement("pwa-install-prompt");
      prompt.setAttribute("manual", "");
      if (mine) prompt.setAttribute("way", mine);
      const theme = this.getAttribute("theme");
      if (theme) prompt.setAttribute("theme", theme);
      prompt.lang = this.language;
      const box = prompt;
      box.addEventListener("pwa-closed", () => box.remove());
      document.body.append(prompt);
    }
    prompt.show();
  }
};
define("pwa-install-button", InstallButton);

export {
  InstallButton
};
