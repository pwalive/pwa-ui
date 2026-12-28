'use client';
/* The base of every part: a custom element that draws itself again when something changes. */
import { inBrowser, type Store } from './core';
import { onTexts, text, type TextKey } from './texts';

// ---------------------------------------------------------------- drawing

export const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);

const PATHS: Record<string, string> = {
  close: 'M6 6l12 12M18 6L6 18',
  open: 'M13 4.500h6.500V11M19 5l-8 8M10 5.500H7A2.500 2.500 0 0 0 4.500 8v9A2.500 2.500 0 0 0 7 19.500h9a2.500 2.500 0 0 0 2.500-2.500v-3',
  edit: 'M4.500 19.500l1-4.300L16 4.700a1.900 1.900 0 0 1 2.700 0l.6.6a1.900 1.900 0 0 1 0 2.700L8.800 18.500zM14 6.700l3.300 3.300',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  download: 'M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14',
  share: 'M12 15V3.5M8.2 7L12 3.2 15.8 7M7 10.5H5.8A1.8 1.8 0 0 0 4 12.300v6.900A1.800 1.800 0 0 0 5.800 21h12.400a1.800 1.800 0 0 0 1.800-1.800v-6.900a1.800 1.800 0 0 0-1.800-1.800H17',
  add: 'M7 3.500h10A3.500 3.500 0 0 1 20.500 7v10a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 17V7A3.500 3.500 0 0 1 7 3.500zM12 8v8M8 12h8',
  more: 'M12 5.500v.01M12 12v.01M12 18.500v.01',
  menu: 'M4.500 7h15M4.500 12h15M4.500 17h15',
  back: 'M14.500 5.500L8 12l6.500 6.500',
  next: 'M9.500 5.500L16 12l-6.500 6.500',
  refresh: 'M20 11.500A8 8 0 1 0 18 17M20 5v6.500h-6.500',
  offline: 'M3.500 3.500l17 17M8.800 15.800a4.700 4.700 0 0 1 5.700-.5M12 19.500v.01M4.800 11.900a10 10 0 0 1 4.200-2.600M14 9.200a10 10 0 0 1 5.200 2.700',
  online: 'M8.500 15.500a5 5 0 0 1 7 0M5.300 12.200a9.600 9.600 0 0 1 13.400 0M2.500 8.800a14 14 0 0 1 19 0M12 19.500v.01',
  bell: 'M18 9.500a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7M10 20a2.300 2.300 0 0 0 4 0',
  belloff: 'M3 3l18 18M8 5a6 6 0 0 1 10 4.500c0 1.800.2 3.200.5 4.300M6.200 8a6 6 0 0 0-.2 1.500c0 6-2 7-2 7h12.500M10 20a2.300 2.300 0 0 0 4 0',
  phone: 'M8.500 2.500h7A2.500 2.500 0 0 1 18 5v14a2.500 2.500 0 0 1-2.500 2.500h-7A2.500 2.500 0 0 1 6 19V5a2.500 2.500 0 0 1 2.500-2.500zM11 18.500h2',
  link: 'M10 14a4.500 4.500 0 0 0 6.400 0l3-3A4.500 4.500 0 0 0 13 4.600L11.800 5.800M14 10a4.500 4.500 0 0 0-6.400 0l-3 3a4.500 4.500 0 0 0 6.400 6.400l1.200-1.200',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.800 8.200l-2.200 5.400-5.400 2.200 2.200-5.400z',
  dock: 'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 20.500h8M3 8h18',
  window: 'M5 4.500h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2zM3 9h18M12 11.500v5m-2.200-2.200L12 16.500l2.200-2.200',
  sparkles: 'M12 4l1.700 4.800L18.500 10.500l-4.800 1.700L12 17l-1.700-4.800L5.500 10.500l4.800-1.700zM18.500 16v4M16.500 18h4',
  cloud: 'M7 18.500a4.500 4.500 0 0 1-.6-8.960 6 6 0 0 1 11.500 1.160A3.900 3.900 0 0 1 17.500 18.500z',
  alert: 'M12 4L2.800 19.500h18.400zM12 10v4.500M12 17.200v.01',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.500M12 7.800v.01',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500V12l3 2',
  disk: 'M4 6.500C4 4.800 7.600 3.500 12 3.500s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6.500v11c0 1.700 3.600 3 8 3s8-1.300 8-3v-11M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  shield: 'M12 3l7.500 2.800v5.700c0 4.600-3.200 8-7.500 9.500-4.300-1.500-7.500-4.900-7.500-9.500V5.800zM8.800 12l2.300 2.300 4.200-4.400',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',
  screen: 'M5 4.500h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 20.500h6M12 16.500v4',
};
export const isIcon = (name: string) => Object.hasOwn(PATHS, name);
export const icon = (name: string) => `<svg class="i${name === 'more' ? ' dots' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name] ?? ''}"/></svg>`;

/** A number of bytes in words: "12 MB". */
export function fileSize(bytes: number, language: string) {
  const step = bytes >= 1e9 ? [1e9, 'gigabyte'] as const : bytes >= 1e6 ? [1e6, 'megabyte'] as const : [1e3, 'kilobyte'] as const;
  return new Intl.NumberFormat(language, { style: 'unit', unit: step[1], unitDisplay: 'short', maximumFractionDigits: bytes / step[0] < 10 ? 1 : 0 }).format(bytes / step[0]);
}

// ---------------------------------------------------------------- style

const BASE = `
:host{--_accent:var(--pwa-accent,#1d4ed8);--_on-accent:var(--pwa-on-accent,#fff);--_radius:var(--pwa-radius,16px);--_font:var(--pwa-font,inherit);
 --_bg:var(--pwa-bg,#fff);--_text:var(--pwa-text,#0f172a);--_soft:var(--pwa-soft,#55607a);--_line:var(--pwa-line,#dfe4ee);--_pale:var(--pwa-pale,#f2f5fa);
 --_good:var(--pwa-good,#15803d);--_bad:var(--pwa-bad,#b91c1c);--_shadow:var(--pwa-shadow,0 1px 2px rgb(15 23 42/.06),0 12px 32px -8px rgb(15 23 42/.22));--_link:var(--pwa-link,var(--_accent));
 font-family:var(--_font);font-size:16px;line-height:1.45;color:var(--_text);-webkit-text-size-adjust:100%;box-sizing:border-box}
:host([data-dark]){--_bg:var(--pwa-bg-dark,#151c2e);--_text:var(--pwa-text-dark,#eef2fb);--_soft:var(--pwa-soft-dark,#a9b4cc);--_line:var(--pwa-line-dark,#2d3853);--_pale:var(--pwa-pale-dark,#1f2940);
 --_good:var(--pwa-good-dark,#4ade80);--_bad:var(--pwa-bad-dark,#fca5a5);--_shadow:var(--pwa-shadow-dark,0 1px 2px rgb(0 0 0/.4),0 16px 40px -8px rgb(0 0 0/.6));--_link:var(--pwa-link-dark,#93b4ff)}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
p,h2,ol,ul{margin:0;padding:0}
h2{font-size:17px;line-height:1.3;font-weight:650;letter-spacing:-.01em;overflow-wrap:anywhere}
p{color:var(--_soft);font-size:15px;overflow-wrap:anywhere}
.i{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
button,.b{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 18px;border:1px solid transparent;border-radius:calc(var(--_radius)*.7);background:var(--_accent);color:var(--_on-accent);font-size:15px;font-weight:600;line-height:1.25;text-decoration:none;transition:filter .15s,background .15s,transform .1s}
.b:hover{filter:brightness(1.1)}.b:active{transform:scale(.98)}.b[disabled]{opacity:.6;cursor:default;transform:none}
.b.quiet{background:transparent;border-color:var(--_line);color:var(--_text)}.b.quiet:hover{background:var(--_pale);filter:none}
.b.bare{padding-inline:12px;background:transparent;color:var(--_soft)}.b.bare:hover{background:var(--_pale);color:var(--_text);filter:none}
.dots{stroke-width:3.6}
.b .i{width:20px;height:20px}
.x{display:grid;place-items:center;width:44px;height:44px;flex:none;border:0;border-radius:50%;background:transparent;color:var(--_soft)}.x:hover{background:var(--_pale);color:var(--_text)}.x .i{width:20px;height:20px}
:focus-visible{outline:3px solid var(--_link);outline-offset:2px}
.card{background:var(--_bg);color:var(--_text);border:1px solid var(--_line);border-radius:var(--_radius);box-shadow:var(--_shadow)}
.row{display:flex;align-items:center;gap:6px 4px;flex-wrap:wrap}
.mark{display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:calc(var(--_radius)*.75);background:var(--_pale);color:var(--_link)}
.spin{animation:spin 1s linear infinite}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes spin{to{transform:rotate(1turn)}}
@keyframes up{from{transform:translateY(24px);opacity:0}}
@keyframes down{from{transform:translateY(-24px);opacity:0}}
@keyframes fade{from{opacity:0}}
@media (prefers-reduced-motion:reduce){*,::before,::after{animation-duration:.01ms!important;transition-duration:.01ms!important}}
@media (forced-colors:active){.b{border-color:ButtonText}.i{stroke:currentColor}}
@media print{:host{display:none!important}}
`;

const sheets = new Map<string, CSSStyleSheet>();
function sheet(css: string) {
  let found = sheets.get(css);
  if (!found) { found = new CSSStyleSheet(); found.replaceSync(css); sheets.set(css, found); }
  return found;
}

// ---------------------------------------------------------------- dark or light

/** An attribute or class on the page wins, then the page's own `color-scheme`. A page that is only light stays light. */
function pageIsDark(): boolean {
  const root = document.documentElement;
  const named = root.dataset.theme || root.dataset.mode || root.dataset.bsTheme;
  if (named === 'dark' || root.classList.contains('dark')) return true;
  if (named === 'light' || root.classList.contains('light')) return false;
  const own = getComputedStyle(root).colorScheme;
  const scheme = own && own !== 'normal' ? own : document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content ?? '';
  return scheme.includes('dark') && (!scheme.includes('light') || matchMedia('(prefers-color-scheme: dark)').matches);
}
const living = new Set<PwaElement>();
let watching = false;
function watchPage() {
  if (watching) return;
  watching = true;
  const all = () => living.forEach((item) => item.update());
  new MutationObserver(all).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'lang', 'data-theme', 'data-mode', 'data-bs-theme', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', all);
  onTexts(all);
}

// ---------------------------------------------------------------- one message at a time

const stage = new Map<PwaElement, number>();
const first = () => [...stage].sort((a, b) => b[1] - a[1])[0]?.[0];
/**
 * Floating messages ask for the place at the edge of the screen. Only the most important one gets it,
 * so a visitor never has an install offer and an update message on top of each other.
 */
export function takeStage(item: PwaElement, importance: number): boolean {
  const before = first();
  if (importance > 0) stage.set(item, importance); else stage.delete(item);
  const now = first();
  if (now !== before) { before?.update(); now?.update(); }
  return importance > 0 && now === item;
}

// ---------------------------------------------------------------- the element

// On the server there is no HTMLElement. The class still loads there and draws nothing.
const Host = (inBrowser ? HTMLElement : class {}) as typeof HTMLElement;

export abstract class PwaElement extends Host {
  static css = '';
  /** Stores that make this part draw again. */
  protected stores: Store<never>[] = [];
  protected root!: ShadowRoot;
  private stops: (() => void)[] = [];
  private planned = false;
  private last = '';

  constructor() {
    super();
    if (!inBrowser) return;
    this.root = this.attachShadow({ mode: 'open' });
    this.root.adoptedStyleSheets = [sheet(BASE), sheet((this.constructor as typeof PwaElement).css)];
    this.root.addEventListener('click', (event) => {
      const button = (event.target as Element).closest?.<HTMLElement>('[data-do]');
      if (button && !button.hasAttribute('disabled')) this.act(button.dataset.do!, button, event as MouseEvent);
    });
  }

  connectedCallback() {
    living.add(this);
    watchPage();
    this.stops = this.stores.map((store) => store.subscribe(() => this.update()));
    this.connected();
    this.draw();
  }
  disconnectedCallback() { living.delete(this); takeStage(this, 0); this.stops.forEach((stop) => stop()); this.stops = []; this.disconnected(); }
  attributeChangedCallback() { this.update(); }

  protected connected() {}
  protected disconnected() {}
  /** After the inside changed. */
  protected drawn() {}
  /** A button with `data-do="name"` was pressed. */
  protected act(_name: string, _button: HTMLElement, _event: MouseEvent) {}
  protected abstract html(): string;

  /** Draws once, soon, however many things changed. */
  update() {
    if (this.planned || !this.isConnected) return;
    this.planned = true;
    queueMicrotask(() => { this.planned = false; if (this.isConnected) this.draw(); });
  }
  private draw() {
    const own = this.closest('[data-pwa-theme]')?.getAttribute('data-pwa-theme') ?? this.getAttribute('theme');
    this.toggleAttribute('data-dark', own ? own === 'dark' : pageIsDark());
    const html = this.html();
    if (html === this.last) return;
    this.last = html;
    const focus = (this.root.activeElement as HTMLElement | null)?.dataset.do;
    this.root.innerHTML = html;
    if (focus) this.root.querySelector<HTMLElement>(`[data-do="${focus}"]`)?.focus({ preventScroll: true });
    this.drawn();
  }

  // Short names for things every part needs.
  protected get look() { return this.hasAttribute('data-dark') ? 'dark' : 'light'; }
  protected get language() { return this.closest('[lang]')?.getAttribute('lang') || navigator.language || 'en'; }
  protected t(key: TextKey, values?: Record<string, string | number>) { return esc(text(this.language, key, values)); }
  /** The same without escaping, for textContent. */
  protected plain(key: TextKey, values?: Record<string, string | number>) { return text(this.language, key, values); }
  /** An attribute of the part, or the built-in text. */
  protected word(attribute: string, key: TextKey, values?: Record<string, string | number>) { return this.hasAttribute(attribute) ? esc(this.getAttribute(attribute)) : this.t(key, values); }
  protected number(attribute: string, fallback: number) { const value = Number.parseFloat(this.getAttribute(attribute) ?? ''); return Number.isFinite(value) ? value : fallback; }
  /** Sends `pwa-…`. Returns false when somebody called preventDefault(). */
  protected send(name: string, detail: unknown = null) { return this.dispatchEvent(new CustomEvent(`pwa-${name}`, { bubbles: true, composed: true, cancelable: true, detail })); }
}

export function define(tag: string, part: CustomElementConstructor) {
  if (inBrowser && !customElements.get(tag)) customElements.define(tag, part);
}
