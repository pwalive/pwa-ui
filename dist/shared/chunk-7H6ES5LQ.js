/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  icon
} from "./chunk-V7Y6GA67.js";

// src/elements/swipe-row.ts
var current = null;
var SwipeRow = class extends PwaElement {
  static css = `:host{display:block;position:relative;isolation:isolate;overflow:hidden;touch-action:pan-y;background:var(--_bg)}
.side{position:absolute;inset-block:0;display:flex;opacity:0}.side.start{inset-inline-start:0}.side.end{inset-inline-end:0}.side.on{opacity:1}
.front{position:relative;z-index:1;display:flex;align-items:center;min-height:52px;background:var(--_bg);color:var(--_text);transition:transform .24s cubic-bezier(.2,.9,.3,1)}.front.drag{transition:none}
.in{flex:1;min-width:0}.more{display:none;margin-inline-end:6px}@media (hover:hover) and (pointer:fine){.more{display:grid}}.more .i{transform:rotate(90deg)}
::slotted([slot]){flex:none;box-sizing:border-box;min-width:82px;height:100%;margin:0!important;padding:6px 14px!important;border:0!important;border-radius:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:#475569!important;color:#fff!important;font-family:var(--_font);font-size:14px;font-weight:600;line-height:1.2;text-decoration:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
::slotted([data-tone="bad"]){background:#b91c1c!important}::slotted([data-tone="good"]){background:#15803d!important}::slotted([data-tone="accent"]){background:var(--_accent)!important;color:var(--_on-accent)!important}
::slotted([slot]:focus-visible){outline:3px solid #fff!important;outline-offset:-5px!important}`;
  static observedAttributes = ["full", "theme"];
  at = 0;
  // how far the front is moved: positive shows the start
  from = 0;
  down = null;
  moving = false;
  shown = "";
  quiet = 0;
  // the click that ends a pull is no click
  connected() {
    this.addEventListener("pointerdown", this.begin);
    this.addEventListener("pointermove", this.move);
    this.addEventListener("pointerup", this.end);
    this.addEventListener("pointercancel", this.end);
    this.addEventListener("click", this.pressed, true);
    this.addEventListener("focusin", this.focused);
    this.addEventListener("focusout", this.left);
  }
  disconnected() {
    if (current === this) this.forget();
  }
  html() {
    return `<div class="front"><div class="in"><slot></slot></div><button type="button" class="x more" tabindex="-1" data-do="more" aria-label="${this.t("actions")}">${icon("more")}</button></div><div class="side start"><slot name="start"></slot></div><div class="side end"><slot name="end"></slot></div>`;
  }
  /** Shows the buttons of one side. */
  show(side = "end") {
    const width = this.width(side);
    if (!width) return;
    if (current !== this) {
      current?.hide();
      current = this;
      document.addEventListener("pointerdown", this.outside, true);
    }
    this.go(side === "start" ? width : -width);
    if (this.shown === side) return;
    this.shown = side;
    this.send("row-opened", side);
  }
  hide() {
    this.go(0);
    this.shown = "";
    if (current === this) this.forget();
  }
  forget() {
    current = null;
    document.removeEventListener("pointerdown", this.outside, true);
  }
  outside = (event) => {
    if (!event.composedPath().includes(this)) this.hide();
  };
  get sign() {
    return getComputedStyle(this).direction === "rtl" ? -1 : 1;
  }
  width(side) {
    return this.root.querySelector(`.side.${side}`)?.offsetWidth ?? 0;
  }
  go(to) {
    this.at = to;
    const front = this.root.querySelector(".front");
    if (!front) return;
    front.style.transform = to ? `translateX(${to * this.sign}px)` : "";
    for (const side of ["start", "end"]) {
      const box = this.root.querySelector(`.side.${side}`);
      if (side === "start" ? to > 0 : to < 0) box.classList.add("on");
      else if (to) box.classList.remove("on");
    }
  }
  begin = (event) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    this.down = { x: event.clientX, y: event.clientY, id: event.pointerId, time: event.timeStamp };
    this.from = this.at;
    this.moving = false;
  };
  move = (event) => {
    if (!this.down || event.pointerId !== this.down.id) return;
    const x = (event.clientX - this.down.x) * this.sign;
    if (!this.moving) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(event.clientY - this.down.y)) return;
      this.moving = true;
      this.setPointerCapture(event.pointerId);
      this.root.querySelector(".front").classList.add("drag");
      if (current !== this) current?.hide();
    }
    const to = this.from + x;
    const width = this.width(to > 0 ? "start" : "end");
    const extra = Math.max(0, Math.abs(to) - width);
    this.go(Math.sign(to) * (Math.min(Math.abs(to), width) + (width && this.hasAttribute("full") ? extra : extra * 0.2)));
  };
  end = (event) => {
    const { down } = this;
    this.down = null;
    if (!down || !this.moving) return;
    this.root.querySelector(".front").classList.remove("drag");
    this.quiet = Date.now();
    const side = this.at > 0 ? "start" : "end";
    const width = this.width(side);
    const speed = (event.clientX - down.x) * this.sign / Math.max(1, event.timeStamp - down.time);
    const far = Math.abs(this.at);
    if (event.type === "pointerup" && this.hasAttribute("full") && width && far > Math.max(width + 40, this.offsetWidth * 0.6)) {
      const buttons = this.querySelectorAll(`:scope > [slot="${side}"]`);
      this.quiet = 0;
      this.hide();
      buttons[side === "start" ? 0 : buttons.length - 1]?.click();
    } else if (width && (far > width / 2 || Math.abs(speed) > 0.5) && (Math.abs(speed) < 0.2 || Math.sign(speed) === Math.sign(this.at))) this.show(side);
    else this.hide();
    this.moving = false;
  };
  pressed = (event) => {
    const button = event.target.closest?.("[slot]");
    if (Date.now() - this.quiet < 60) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (button?.parentElement === this) {
      setTimeout(() => this.hide());
      return;
    }
    if (this.at && !event.composedPath().some((item) => item.dataset?.do === "more")) {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
    }
  };
  focused = (event) => {
    const item = event.target;
    if (item === this || !item.matches(":focus-visible")) return;
    if (item.slot && item.parentElement === this) this.show(item.slot);
    else if (this.at) this.hide();
  };
  left = (event) => {
    if (this.at && !this.contains(event.relatedTarget)) this.hide();
  };
  act() {
    if (this.at) {
      this.hide();
      return;
    }
    this.show(this.width("end") ? "end" : "start");
  }
};
define("pwa-swipe-row", SwipeRow);

export {
  SwipeRow
};
