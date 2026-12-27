'use client';
import { isInstalledApp } from '../core';
import { define, PwaElement } from '../element';

/**
 * The bottom menu of a phone app. Your own links go inside, so it works before any script runs:
 *   <pwa-tab-bar><a href="/"><svg …/>Home</a><a href="/orders" data-badge="3"><svg …/>Orders</a></pwa-tab-bar>
 *
 * Marks the current page, keeps clear of the iPhone home line, hides while the keyboard is open.
 * Attributes: label, only="app" (not in a browser tab), max-width (768: hidden on wider screens, 0: always there), inline.
 */
export class TabBar extends PwaElement {
  static override css = `:host{display:block}
nav{display:flex;justify-content:space-around;background:var(--_bg);border-top:1px solid var(--_line);padding:4px 6px calc(4px + env(safe-area-inset-bottom))}
.float{position:fixed;inset-inline:0;bottom:0;z-index:calc(var(--pwa-layer,1000) - 1)}
::slotted(a),::slotted(button){position:relative;flex:1 1 0;min-width:0;max-width:140px;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;border:0;border-radius:12px;background:none;color:var(--_soft)!important;line-height:1.2;font-family:var(--_font);font-size:11.5px;font-weight:600;text-decoration:none!important;text-align:center;-webkit-tap-highlight-color:transparent}
::slotted([aria-current="page"]){color:var(--_link)!important}::slotted(:active){background:var(--_pale)}::slotted(:focus-visible){outline:3px solid var(--_link);outline-offset:-3px}
::slotted([data-badge]:not([data-badge=""]):not([data-badge="0"]))::after{content:attr(data-badge);position:absolute;top:2px;inset-inline-start:calc(50% + 5px);box-sizing:border-box;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#dc2626;color:#fff;font-size:11px;line-height:18px;font-weight:700}
::slotted([data-badge="new"])::after{content:""!important;min-width:9px!important;width:9px;height:9px!important;padding:0!important;top:5px!important}`;
  static observedAttributes = ['label', 'only', 'max-width', 'inline', 'theme'];
  private readonly again = () => this.update();
  private readonly mark = () => {
    const here = location.pathname.replace(/\/$/, '') || '/';
    let best: HTMLAnchorElement | null = null;
    const links = [...this.querySelectorAll<HTMLAnchorElement>(':scope > a[href]')];
    for (const link of links) {
      const path = new URL(link.href).pathname.replace(/\/$/, '') || '/';
      if ((here === path || (path !== '/' && here.startsWith(`${path}/`))) && (!best || path.length > new URL(best.href).pathname.length)) best = link;
    }
    for (const link of links) if (link === best) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  };
  private view: MediaQueryList | null = null;

  protected override connected() {
    const width = this.number('max-width', 768);
    this.view = width ? matchMedia(`(max-width: ${width}px)`) : null;
    this.view?.addEventListener('change', this.again);
    window.visualViewport?.addEventListener('resize', this.again);
    if (!this.hasAttribute('manual')) {
      this.mark();
      addEventListener('popstate', this.mark);
      (window as { navigation?: EventTarget }).navigation?.addEventListener('currententrychange', this.mark);      // single-page apps
    }
  }
  protected override disconnected() {
    this.view?.removeEventListener('change', this.again);
    window.visualViewport?.removeEventListener('resize', this.again);
    removeEventListener('popstate', this.mark);
    (window as { navigation?: EventTarget }).navigation?.removeEventListener('currententrychange', this.mark);
    document.documentElement.style.removeProperty('--pwa-tab-bar-height');
  }

  protected html() {
    const inline = this.hasAttribute('inline');
    const typing = /^(input|textarea)$/i.test(document.activeElement?.tagName ?? '') && window.visualViewport && innerHeight - window.visualViewport.height > 150;
    const away = !inline && ((this.getAttribute('only') === 'app' && !isInstalledApp()) || (this.view && !this.view.matches) || typing);
    return `<nav aria-label="${this.word('label', 'menu')}"${inline ? '' : ' class="float"'}${away ? ' hidden' : ''}><slot></slot></nav>`;
  }
  protected override drawn() {
    if (this.hasAttribute('inline')) return;
    // Floating messages and your page can keep clear of it: padding-bottom: var(--pwa-tab-bar-height)
    document.documentElement.style.setProperty('--pwa-tab-bar-height', `${this.root.querySelector('nav')!.offsetHeight}px`);
  }
}
define('pwa-tab-bar', TabBar);
