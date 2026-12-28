/*! PWA UI 1.1.0 | MIT | https://github.com/pwalive/pwa-ui */
import {
  PwaElement,
  define,
  esc,
  icon
} from "./chunk-V7Y6GA67.js";
import {
  inBrowser,
  memory,
  networkStore
} from "./chunk-QVWCE453.js";

// src/elements/draft-keeper.ts
var NEVER = ["password", "file", "hidden", "submit", "button", "reset", "image"];
var SECRET = /passw|passcode|pwd|secret|token|one-time|\botp\b|\bpin\b|cvc|cvv|\bcsc\b|card.?n|\bcc-|iban|\bssn\b/i;
var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function clearDrafts() {
  sweep(() => true);
}
function sweep(old) {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith("pwa-ui:draft:")) {
      let draft = null;
      try {
        draft = JSON.parse(localStorage.getItem(key));
      } catch {
      }
      if (!draft || old(draft)) localStorage.removeItem(key);
    }
  } catch {
  }
}
var DraftKeeper = class extends PwaElement {
  static css = `:host{display:block}
.note{display:flex;align-items:center;gap:10px;margin-bottom:14px;padding:6px 6px 6px 14px;min-height:48px;border-radius:calc(var(--_radius)*.7);background:var(--_pale);color:var(--_text);font-size:15px;animation:fade .3s}
.note .i{width:20px;height:20px;color:var(--_link)}.note span{flex:1;min-width:0;padding-block:5px;line-height:1.4}.note button:not(.x){min-height:30px;padding:2px 0;border:0;border-radius:6px;background:none;color:var(--_link);font-size:15px;font-weight:650;text-decoration:underline;text-underline-offset:3px}.note button:hover{background:var(--_bg)}.note .x{width:36px;height:36px}`;
  static observedAttributes = ["quiet", "theme"];
  form = null;
  first = /* @__PURE__ */ new Map();
  secrets = /* @__PURE__ */ new WeakSet();
  place = "";
  said = null;
  time = 0;
  removed = null;
  timer = 0;
  busy = false;
  // Fields can come later, for example in a form with steps.
  watch = inBrowser ? new MutationObserver(() => {
    this.restore();
  }) : null;
  connected() {
    sweep((draft) => draft.until < Date.now());
    this.addEventListener("input", this.changed);
    this.addEventListener("change", this.changed);
    this.addEventListener("submit", this.sent);
    this.addEventListener("reset", this.emptied);
    addEventListener("pagehide", this.now);
    document.addEventListener("visibilitychange", this.now);
    this.root.addEventListener("slotchange", this.find);
    this.find();
  }
  disconnected() {
    this.now();
    removeEventListener("pagehide", this.now);
    document.removeEventListener("visibilitychange", this.now);
    this.watch?.disconnect();
    this.form = null;
  }
  find = () => {
    const form = this.querySelector("form");
    if (!form || form === this.form) return;
    this.form = form;
    this.place = `draft:${this.getAttribute("name") || `${location.pathname}#${form.id || form.getAttribute("name") || [...document.forms].indexOf(form)}`}`;
    this.first.clear();
    this.watch?.disconnect();
    this.watch?.observe(form, { childList: true, subtree: true });
    if (!this.hasAttribute("data-wait")) setTimeout(() => this.restore());
  };
  /** Brings the draft back. It runs by itself; the React version calls it when the page is ready. */
  restore() {
    if (!this.form) return;
    const news = [...this.fields()].filter(([id]) => !this.first.has(id));
    for (const [id, field] of news) this.first.set(id, untouched(field));
    const draft = news.length ? this.read() : null;
    if (!draft || !this.put(draft)) return;
    this.time = draft.time;
    this.said = "back";
    this.update();
    this.send("draft-restored", { time: new Date(draft.time) });
  }
  read() {
    try {
      return JSON.parse(memory.read(this.place) ?? "null");
    } catch {
      return null;
    }
  }
  /** Every field that may be kept, with a name that is the same after a reload. */
  fields() {
    const found = /* @__PURE__ */ new Map();
    for (const item of this.form?.elements ?? []) {
      if (!(item instanceof HTMLInputElement || item instanceof HTMLTextAreaElement || item instanceof HTMLSelectElement)) continue;
      if (item.type === "password") this.secrets.add(item);
      const name = item.name || item.id;
      if (!name || NEVER.includes(item.type) || this.secrets.has(item) || SECRET.test(`${name} ${item.autocomplete}`) || item.closest("[data-no-draft]")) continue;
      const choice = item.type === "checkbox" || item.type === "radio" ? `=${item.value}` : "";
      let id = name + choice;
      for (let more = 2; found.has(id); more += 1) id = `${name}${choice}#${more}`;
      found.set(id, item);
    }
    return found;
  }
  put(draft) {
    let done = false;
    this.busy = true;
    for (const [id, field] of this.fields()) {
      const [now, first] = draft.values[id] ?? [];
      if (now === void 0 || !same(first, this.first.get(id)) || !same(read(field), first)) continue;
      write(field, now);
      done = true;
    }
    this.busy = false;
    return done;
  }
  changed = (event) => {
    if (this.busy || !this.form || event.target.form !== this.form) return;
    if (this.said === "removed") {
      this.said = null;
      this.update();
    }
    clearTimeout(this.timer);
    this.timer = window.setTimeout(this.now, 400);
  };
  now = () => {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = 0;
    const fields = this.fields();
    const values = Object.fromEntries(Object.entries(this.read()?.values ?? {}).filter(([id]) => !fields.has(id)));
    for (const [id, field] of fields) {
      const now = read(field);
      const first = this.first.get(id) ?? untouched(field);
      if (!same(now, first)) values[id] = [now, first];
    }
    if (!Object.keys(values).length) {
      memory.write(this.place, null);
      return;
    }
    const time = Date.now();
    memory.write(this.place, JSON.stringify({ time, until: time + this.number("keep-days", 7) * 864e5, values }));
    this.send("draft-saved", { time: new Date(time) });
  };
  sent = (event) => {
    if (event.target !== this.form) return;
    this.now();
    setTimeout(() => {
      if (!event.defaultPrevented && networkStore.get().online) this.clear();
    });
  };
  emptied = (event) => {
    if (event.target === this.form && !this.busy) this.clear();
  };
  /** Forgets the draft. The form stays as it is. */
  clear() {
    clearTimeout(this.timer);
    this.timer = 0;
    memory.write(this.place, null);
    this.said = null;
    this.update();
  }
  html() {
    return `<div role="status">${this.said && !this.hasAttribute("quiet") ? this.note() : ""}</div><slot></slot>`;
  }
  note() {
    const date = new Date(this.time);
    const time = date.toLocaleString(this.language, date.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? { timeStyle: "short" } : { dateStyle: "medium", timeStyle: "short" });
    const [words, name, label] = this.said === "back" ? [this.t("draft_back", { time }), "again", this.t("draft_again")] : [this.t("draft_removed"), "undo", this.t("undo")];
    return `<div class="note">${icon("edit")}<span>${words} <button type="button" data-do="${esc(name)}">${label}</button></span><button type="button" class="x" data-do="close" aria-label="${this.t("close")}">${icon("close")}</button></div>`;
  }
  act(name) {
    if (name === "close") {
      this.said = null;
      this.update();
      return;
    }
    if (name === "undo") {
      if (this.removed && this.put(this.removed)) memory.write(this.place, JSON.stringify(this.removed));
      this.said = "back";
      this.update();
      return;
    }
    this.now();
    this.removed = this.read();
    this.busy = true;
    for (const [id, field] of this.fields()) {
      const first = this.first.get(id);
      if (first !== void 0 && !same(read(field), first)) write(field, first);
    }
    this.busy = false;
    this.clear();
    this.said = "removed";
    this.send("draft-removed");
  }
};
define("pwa-draft-keeper", DraftKeeper);
var chosen = (field, test) => [...field.options].filter(test).map((option) => option.value);
function read(field) {
  if (field instanceof HTMLSelectElement && field.multiple) return chosen(field, (option) => option.selected);
  return field.type === "checkbox" || field.type === "radio" ? field.checked : field.value;
}
function untouched(field) {
  if (field instanceof HTMLSelectElement) {
    const first = chosen(field, (option) => option.defaultSelected);
    return field.multiple ? first : first.at(-1) ?? field.options[0]?.value ?? "";
  }
  return field.type === "checkbox" || field.type === "radio" ? field.defaultChecked : field.defaultValue;
}
function write(field, value) {
  if (typeof value === "boolean") {
    const box = field;
    if (box.checked === value) return;
    if (value || box.type === "checkbox") box.click();
    else box.checked = false;
    return;
  }
  if (Array.isArray(value)) for (const option of field.options) option.selected = value.includes(option.value);
  else Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.dispatchEvent(new Event("change", { bubbles: true }));
}

export {
  clearDrafts,
  DraftKeeper
};
