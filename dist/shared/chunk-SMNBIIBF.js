/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-V7Y6GA67.js";
import {
  isInstalledApp
} from "./chunk-QVWCE453.js";

// src/elements/pull-refresh.ts
var PullRefresh = class extends PwaElement {
  static css = `:host{display:block}
.pull{position:fixed;z-index:calc(var(--pwa-layer,1000) + 1);top:env(safe-area-inset-top);inset-inline-start:50%;width:46px;height:46px;margin-inline-start:-23px;margin-top:-56px;display:grid;place-items:center;border-radius:50%;background:var(--_bg);color:var(--_link);border:1px solid var(--_line);box-shadow:var(--_shadow);pointer-events:none}
.pull.back{transition:transform .25s}`;
  static observedAttributes = ["theme"];
  start = 0;
  distance = 0;
  active = false;
  working = false;
  down = (event) => {
    if (this.working || scrollY > 0 || event.touches.length !== 1 || document.querySelector("dialog:modal")) return;
    for (let item = event.target; item; item = item.parentElement) if (item.scrollTop > 0) return;
    this.start = event.touches[0].clientY;
    this.active = true;
  };
  move = (event) => {
    if (!this.active) return;
    this.distance = Math.max(0, event.touches[0].clientY - this.start);
    if (this.distance === 0 || scrollY > 0) {
      this.active = false;
      this.place(0);
      return;
    }
    if (event.cancelable) event.preventDefault();
    this.place(Math.min(120, this.distance * 0.5));
  };
  up = () => {
    if (!this.active) return;
    this.active = false;
    if (this.distance * 0.5 >= 80) void this.refresh();
    else this.place(0, true);
    this.distance = 0;
  };
  connected() {
    if (!this.hasAttribute("always") && !isInstalledApp()) return;
    document.documentElement.style.overscrollBehaviorY = "contain";
    addEventListener("touchstart", this.down, { passive: true });
    addEventListener("touchmove", this.move, { passive: false });
    addEventListener("touchend", this.up);
    addEventListener("touchcancel", this.up);
  }
  disconnected() {
    removeEventListener("touchstart", this.down);
    removeEventListener("touchmove", this.move);
    removeEventListener("touchend", this.up);
    removeEventListener("touchcancel", this.up);
    document.documentElement.style.overscrollBehaviorY = "";
  }
  place(y, slowly = false) {
    const circle = this.root.querySelector(".pull");
    circle.classList.toggle("back", slowly);
    circle.style.transform = y ? `translateY(${y}px)` : "";
    if (!this.working) circle.querySelector(".i").style.transform = `rotate(${y * 3}deg)`;
  }
  /** Starts it from code, for example from a button. */
  async refresh() {
    if (this.working) return;
    const jobs = [];
    this.working = true;
    this.place(80, true);
    this.root.querySelector(".i").classList.add("spin");
    this.root.querySelector(".sr").textContent = this.plain("refresh_working");
    this.send("refresh", { until: (job) => jobs.push(job) });
    if (!jobs.length) {
      location.reload();
      return;
    }
    await Promise.allSettled([...jobs, new Promise((done) => {
      setTimeout(done, 500);
    })]);
    this.working = false;
    this.root.querySelector(".i").classList.remove("spin");
    this.root.querySelector(".sr").textContent = this.plain("refresh_done");
    this.place(0, true);
  }
  html() {
    return `<div class="pull" aria-hidden="true">${icon("refresh")}</div><span class="sr" role="status"></span>`;
  }
};
define("pwa-pull-refresh", PullRefresh);

export {
  PullRefresh
};
