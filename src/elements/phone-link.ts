'use client';
import { detectDevice } from '../core';
import { closeDialog, dialogCss, dialogHtml, openDialog } from '../dialog';
import { define, esc, icon, PwaElement } from '../element';
import { qrCode, qrPicture } from '../qr';

/**
 * For people on a computer: a button that shows this page as a QR code, so that they go on, and install, on their phone.
 * It is not there on phones and tablets. The code is made here, no other service sees the address.
 *
 * Attributes: url (this page), heading, text, label, quiet, inline (the code stays in the page), manual (only opens with show()),
 * always (also on phones). Events: pwa-phone-shown, pwa-closed.
 */
export class PhoneLink extends PwaElement {
  static override css = `${dialogCss}:host{display:inline-block}:host([inline]){display:block}
.code{flex:none;width:min(248px,100%);margin:18px auto 0;border-radius:18px;background:#fff;border:1px solid var(--_line);overflow:hidden}.code svg{display:block;width:100%;height:auto}
.window{text-align:center}.window h2{font-size:21px;padding-inline:36px}.window p{margin-top:8px}.address{font-size:14px;color:var(--_text);font-weight:600}.window .row{justify-content:center;margin-top:18px}
.box{display:flex;flex-wrap:wrap;align-items:center;gap:18px;padding:18px}.box .code{width:148px;margin:0;border-radius:12px}.box>div:last-child{flex:1 1 190px;min-width:0}.box p{margin-top:4px}.box .row{margin-top:12px}`;
  static observedAttributes = ['url', 'heading', 'text', 'label', 'quiet', 'inline', 'manual', 'always', 'theme'];
  private open = false;
  private readonly again = () => this.update();

  protected override connected() {
    addEventListener('popstate', this.again);
    (window as { navigation?: EventTarget }).navigation?.addEventListener('currententrychange', this.again);      // single-page apps
  }
  protected override disconnected() {
    removeEventListener('popstate', this.again);
    (window as { navigation?: EventTarget }).navigation?.removeEventListener('currententrychange', this.again);
  }

  /** Opens the window with the code. */
  show() { this.open = true; this.update(); this.send('phone-shown'); }
  hide() { closeDialog(this.root); }

  private get address() { return new URL(this.getAttribute('url') || location.href, location.href).href; }
  private picture() {
    const code = qrCode(this.address);
    return code ? `<div class="code">${qrPicture(code, this.t('phone_code', { address: this.short }))}</div>` : '';
  }
  private get short() { const { host, pathname } = new URL(this.address); return host + (pathname === '/' ? '' : pathname); }

  protected html() {
    const { os } = detectDevice();
    if ((os === 'ios' || os === 'android') && !this.hasAttribute('always') && !this.open) return '';
    const title = this.word('heading', 'phone_title');
    const words = this.word('text', 'phone_text');
    const copy = `<button type="button" class="b quiet" data-do="copy">${icon('link')}<span aria-live="polite">${this.t('open_copy')}</span></button>`;
    if (this.hasAttribute('inline')) return `<section class="card box">${this.picture()}<div><h2>${title}</h2><p>${words}</p><div class="row">${copy}</div></div></section>`;
    const button = this.hasAttribute('manual') ? '' : `<button type="button" class="b${this.hasAttribute('quiet') ? ' quiet' : ''}" data-do="show">${icon('phone')}${this.word('label', 'phone_title')}</button>`;
    return button + (this.open ? dialogHtml(`<div class="window"><h2>${title}</h2><p>${words}</p>${this.picture()}<p class="address">${esc(this.short)}</p><div class="row">${copy}</div></div>`, { close: this.t('close'), name: title }) : '');
  }
  protected override drawn() {
    if (this.open) openDialog(this.root, () => { this.open = false; this.update(); this.send('closed'); });
  }
  protected override async act(name: string, button: HTMLElement) {
    if (name === 'show') { this.show(); return; }
    if (name === 'close') { this.hide(); return; }
    let done = false;
    try { await navigator.clipboard.writeText(this.address); done = true; } catch { /* said below */ }
    button.querySelector('span')!.textContent = this.plain(done ? 'copied' : 'copy_failed');
  }
}
define('pwa-phone-link', PhoneLink);
