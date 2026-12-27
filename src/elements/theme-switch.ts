'use client';
import { memory, setTheme, themeStore, type Theme } from '../core';
import { define, icon, PwaElement } from '../element';

const CHOICES: [Theme, string][] = [['system', 'screen'], ['light', 'sun'], ['dark', 'moon']];

/**
 * System, Light or Dark. Sets data-theme, the class "dark" and color-scheme on <html>, and remembers it.
 * Attribute: icons-only. Event: pwa-theme (detail: 'system', 'light' or 'dark').
 */
export class ThemeSwitch extends PwaElement {
  static override css = `:host{display:inline-block;max-width:100%}
div{display:inline-flex;max-width:100%;gap:2px;padding:4px;border-radius:calc(var(--_radius)*.8);background:var(--_pale);border:1px solid var(--_line)}
button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:5px 13px;border:0;border-radius:calc(var(--_radius)*.6);background:none;color:var(--_soft);font-size:14.5px;font-weight:600;min-width:0}button .i{width:18px;height:18px}
button:hover{color:var(--_text)}[aria-checked="true"]{background:var(--_bg);color:var(--_text);box-shadow:0 1px 3px rgb(0 0 0/.16)}`;
  static observedAttributes = ['icons-only', 'theme'];
  protected override stores = [themeStore] as never[];
  protected override connected() {
    const saved = memory.read('theme');
    setTheme(saved === 'light' || saved === 'dark' ? saved : 'system', false);
    this.root.addEventListener('keydown', this.keys);
  }
  protected override disconnected() { this.root.removeEventListener('keydown', this.keys); }
  private readonly keys = (event: Event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[(event as KeyboardEvent).key];
    if (!step) return;
    event.preventDefault();
    const next = CHOICES[(CHOICES.findIndex(([id]) => id === themeStore.get().theme) + step + CHOICES.length) % CHOICES.length]![0];
    this.act(next);
    queueMicrotask(() => this.root.querySelector<HTMLElement>(`[data-do="${next}"]`)?.focus());
  };
  protected html() {
    const now = themeStore.get().theme;
    const small = this.hasAttribute('icons-only');
    return `<div role="radiogroup" aria-label="${this.t('theme')}">${CHOICES.map(([id, picture]) => { const label = this.t(`theme_${id}`); return `<button type="button" role="radio" aria-checked="${id === now}" tabindex="${id === now ? 0 : -1}" data-do="${id}"${small ? ` aria-label="${label}" title="${label}"` : ''}>${icon(picture)}${small ? '' : label}</button>`; }).join('')}</div>`;
  }
  protected override act(name: string) { setTheme(name as Theme); this.send('theme', name); }
}
define('pwa-theme-switch', ThemeSwitch);
