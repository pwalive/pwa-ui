'use client';
import { inBrowser, memory, networkStore } from '../core';
import { define, esc, icon, PwaElement } from '../element';

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Value = string | boolean | string[];
interface Draft { time: number; until: number; values: Record<string, [now: Value, first: Value]> }

const NEVER = ['password', 'file', 'hidden', 'submit', 'button', 'reset', 'image'];
// Names and autocomplete words of things that must not stay on a device.
const SECRET = /passw|passcode|pwd|secret|token|one-time|\botp\b|\bpin\b|cvc|cvv|\bcsc\b|card.?n|\bcc-|iban|\bssn\b/i;
const same = (a: Value | undefined, b: Value | undefined) => JSON.stringify(a) === JSON.stringify(b);

/** Removes every kept draft from this device. Call it when somebody signs out. */
export function clearDrafts() { sweep(() => true); }
function sweep(old: (draft: Draft) => boolean) {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith('pwa-ui:draft:')) {
      let draft: Draft | null = null;
      try { draft = JSON.parse(localStorage.getItem(key)!) as Draft; } catch { /* broken: away with it */ }
      if (!draft || old(draft)) localStorage.removeItem(key);
    }
  } catch { /* no storage */ }
}

/**
 * Keeps what somebody writes in a form, on this device, until it is sent. After a reload, a crash or a closed tab it is back.
 *   <pwa-draft-keeper name="contact"><form>…</form></pwa-draft-keeper>
 *
 * Never kept: passwords, codes, card numbers, files, hidden fields, and everything inside data-no-draft.
 * A normal form forgets its draft when it is sent. When your code sends it, call clear() after it worked.
 *
 * Attributes: name (default: the address and the form), keep-days (7), quiet (no message).
 * Methods: clear(). Events: pwa-draft-saved, pwa-draft-restored, pwa-draft-removed.
 */
export class DraftKeeper extends PwaElement {
  static override css = `:host{display:block}
.note{display:flex;align-items:center;gap:10px;margin-bottom:14px;padding:6px 6px 6px 14px;min-height:48px;border-radius:calc(var(--_radius)*.7);background:var(--_pale);color:var(--_text);font-size:15px;animation:fade .3s}
.note .i{width:20px;height:20px;color:var(--_link)}.note span{flex:1;min-width:0;padding-block:5px;line-height:1.4}.note button:not(.x){min-height:30px;padding:2px 0;border:0;border-radius:6px;background:none;color:var(--_link);font-size:15px;font-weight:650;text-decoration:underline;text-underline-offset:3px}.note button:hover{background:var(--_bg)}.note .x{width:36px;height:36px}`;
  static observedAttributes = ['quiet', 'theme'];
  private form: HTMLFormElement | null = null;
  private first = new Map<string, Value>();
  private secrets = new WeakSet<Element>();
  private place = '';
  private said: 'back' | 'removed' | null = null;
  private time = 0;
  private removed: Draft | null = null;
  private timer = 0;
  private busy = false;
  // Fields can come later, for example in a form with steps.
  private readonly watch = inBrowser ? new MutationObserver(() => { this.restore(); }) : null;

  protected override connected() {
    sweep((draft) => draft.until < Date.now());
    this.addEventListener('input', this.changed);
    this.addEventListener('change', this.changed);
    this.addEventListener('submit', this.sent);
    this.addEventListener('reset', this.emptied);
    addEventListener('pagehide', this.now);
    document.addEventListener('visibilitychange', this.now);
    this.root.addEventListener('slotchange', this.find);
    this.find();
  }
  protected override disconnected() {
    this.now();
    removeEventListener('pagehide', this.now);
    document.removeEventListener('visibilitychange', this.now);
    this.watch?.disconnect();
    this.form = null;
  }

  private readonly find = () => {
    const form = this.querySelector('form');
    if (!form || form === this.form) return;
    this.form = form;
    this.place = `draft:${this.getAttribute('name') || `${location.pathname}#${form.id || form.getAttribute('name') || [...document.forms].indexOf(form)}`}`;
    this.first.clear();
    this.watch?.disconnect();
    this.watch?.observe(form, { childList: true, subtree: true });
    if (!this.hasAttribute('data-wait')) setTimeout(() => this.restore());          // after React, Vue and others have finished the form
  };
  /** Brings the draft back. It runs by itself; the React version calls it when the page is ready. */
  restore() {
    if (!this.form) return;
    const news = [...this.fields()].filter(([id]) => !this.first.has(id));
    for (const [id, field] of news) this.first.set(id, untouched(field));
    const draft = news.length ? this.read() : null;
    if (!draft || !this.put(draft)) return;
    this.time = draft.time;
    this.said = 'back';
    this.update();
    this.send('draft-restored', { time: new Date(draft.time) });
  }
  private read(): Draft | null { try { return JSON.parse(memory.read(this.place) ?? 'null') as Draft | null; } catch { return null; } }

  /** Every field that may be kept, with a name that is the same after a reload. */
  private fields() {
    const found = new Map<string, Field>();
    for (const item of this.form?.elements ?? []) {
      if (!(item instanceof HTMLInputElement || item instanceof HTMLTextAreaElement || item instanceof HTMLSelectElement)) continue;
      if (item.type === 'password') this.secrets.add(item);                       // stays a secret when somebody presses "show password"
      const name = item.name || item.id;
      if (!name || NEVER.includes(item.type) || this.secrets.has(item) || SECRET.test(`${name} ${item.autocomplete}`) || item.closest('[data-no-draft]')) continue;
      const choice = item.type === 'checkbox' || item.type === 'radio' ? `=${item.value}` : '';
      let id = name + choice;
      for (let more = 2; found.has(id); more += 1) id = `${name}${choice}#${more}`;
      found.set(id, item);
    }
    return found;
  }
  private put(draft: Draft): boolean {
    let done = false;
    this.busy = true;
    for (const [id, field] of this.fields()) {
      const [now, first] = draft.values[id] ?? [];
      // Only where nothing else is: not over a newer text from your server, and not over what somebody is writing already.
      if (now === undefined || !same(first, this.first.get(id)) || !same(read(field), first)) continue;
      write(field, now);
      done = true;
    }
    this.busy = false;
    return done;
  }

  private readonly changed = (event: Event) => {
    if (this.busy || !this.form || (event.target as Field).form !== this.form) return;
    if (this.said === 'removed') { this.said = null; this.update(); }
    clearTimeout(this.timer);
    this.timer = window.setTimeout(this.now, 400);
  };
  private readonly now = () => {
    if (!this.timer) return;
    clearTimeout(this.timer);
    this.timer = 0;
    const fields = this.fields();
    // A step of the form that is not there now keeps its words.
    const values: Draft['values'] = Object.fromEntries(Object.entries(this.read()?.values ?? {}).filter(([id]) => !fields.has(id)));
    for (const [id, field] of fields) { const now = read(field); const first = this.first.get(id) ?? untouched(field); if (!same(now, first)) values[id] = [now, first]; }
    if (!Object.keys(values).length) { memory.write(this.place, null); return; }
    const time = Date.now();
    memory.write(this.place, JSON.stringify({ time, until: time + this.number('keep-days', 7) * 864e5, values } satisfies Draft));
    this.send('draft-saved', { time: new Date(time) });
  };
  private readonly sent = (event: Event) => {
    if (event.target !== this.form) return;
    this.now();
    // Your code sends it: only you know when it worked. Without a connection nothing was sent.
    setTimeout(() => { if (!event.defaultPrevented && networkStore.get().online) this.clear(); });
  };
  private readonly emptied = (event: Event) => { if (event.target === this.form && !this.busy) this.clear(); };

  /** Forgets the draft. The form stays as it is. */
  clear() {
    clearTimeout(this.timer);
    this.timer = 0;
    memory.write(this.place, null);
    this.said = null;
    this.update();
  }

  protected html() { return `<div role="status">${this.said && !this.hasAttribute('quiet') ? this.note() : ''}</div><slot></slot>`; }
  private note() {
    const date = new Date(this.time);
    const time = date.toLocaleString(this.language, date.toDateString() === new Date().toDateString() ? { timeStyle: 'short' } : { dateStyle: 'medium', timeStyle: 'short' });
    const [words, name, label] = this.said === 'back' ? [this.t('draft_back', { time }), 'again', this.t('draft_again')] : [this.t('draft_removed'), 'undo', this.t('undo')];
    return `<div class="note">${icon('edit')}<span>${words} <button type="button" data-do="${esc(name)}">${label}</button></span><button type="button" class="x" data-do="close" aria-label="${this.t('close')}">${icon('close')}</button></div>`;
  }
  protected override act(name: string) {
    if (name === 'close') { this.said = null; this.update(); return; }
    if (name === 'undo') {
      if (this.removed && this.put(this.removed)) memory.write(this.place, JSON.stringify(this.removed));
      this.said = 'back';
      this.update();
      return;
    }
    this.now();
    this.removed = this.read();
    this.busy = true;
    for (const [id, field] of this.fields()) { const first = this.first.get(id); if (first !== undefined && !same(read(field), first)) write(field, first); }
    this.busy = false;
    this.clear();
    this.said = 'removed';
    this.send('draft-removed');
  }
}
define('pwa-draft-keeper', DraftKeeper);

const chosen = (field: HTMLSelectElement, test: (option: HTMLOptionElement) => boolean) => [...field.options].filter(test).map((option) => option.value);
function read(field: Field): Value {
  if (field instanceof HTMLSelectElement && field.multiple) return chosen(field, (option) => option.selected);
  return field.type === 'checkbox' || field.type === 'radio' ? (field as HTMLInputElement).checked : field.value;
}
/** What was in the field when the page was loaded. */
function untouched(field: Field): Value {
  if (field instanceof HTMLSelectElement) {
    const first = chosen(field, (option) => option.defaultSelected);
    return field.multiple ? first : first.at(-1) ?? field.options[0]?.value ?? '';
  }
  return field.type === 'checkbox' || field.type === 'radio' ? (field as HTMLInputElement).defaultChecked : field.defaultValue;
}
/** Writes like a person does, so that React, Vue and your own code notice it. */
function write(field: Field, value: Value) {
  if (typeof value === 'boolean') {
    const box = field as HTMLInputElement;
    if (box.checked === value) return;
    if (value || box.type === 'checkbox') box.click(); else box.checked = false;
    return;
  }
  if (Array.isArray(value)) for (const option of (field as HTMLSelectElement).options) option.selected = value.includes(option.value);
  else Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field) as object, 'value')!.set!.call(field, value);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
