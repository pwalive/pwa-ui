'use client';
import { define, esc, PwaElement } from '../element';

const LOGO = '<svg class="logo" viewBox="60 40 568 608" aria-hidden="true"><path fill="#d3d8df" d="M70 188H616V212A44 44 0 0 1 572 256H422A84 84 0 0 0 338 340V565A43 43 0 0 1 295 608H150A80 80 0 0 1 70 528Z"/><path fill="#fff" d="M70 189V140A90 90 0 0 1 160 50H526A90 90 0 0 1 616 140V189Z"/><path fill="#71b24b" d="M422 278H564A54 54 0 0 1 618 332V588A50 50 0 0 1 568 638H410A50 50 0 0 1 360 588V340A62 62 0 0 1 422 278Z"/><g fill="#0f1b3d"><circle cx="167" cy="119.500" r="24.500"/><circle cx="263" cy="119.500" r="24.500"/><rect x="454" y="300" width="70" height="18" rx="9"/><rect x="446" y="585" width="86" height="18" rx="9"/></g></svg>';

/**
 * A badge for apps with a page on the PWA Store at pwa.live, next to your App Store and Google Play badges.
 * List an app for free: https://www.pwa.live/directory/submit/
 *
 * Attributes: href (your app's page), small-text, label.
 */
export class StoreBadge extends PwaElement {
  static override css = `:host{display:inline-block}
a{display:inline-flex;align-items:center;gap:11px;min-height:52px;padding:7px 18px 7px 13px;border-radius:10px;border:1px solid #46526f;background:#0f1b3d;color:#fff;text-decoration:none;line-height:1.1;transition:background .15s}a:hover{background:#1b2a58}
.logo{width:30px;height:32px;flex:none}small{display:block;font-size:11.5px;color:#cdd6ea;margin-bottom:3px}b{font-size:19px;font-weight:650;letter-spacing:-.01em}`;
  static observedAttributes = ['href', 'small-text', 'label', 'theme'];
  protected html() {
    return `<a href="${esc(this.getAttribute('href') || 'https://www.pwa.live/')}" part="link">${LOGO}<span><small>${this.word('small-text', 'store_small')}</small><b>${this.word('label', 'store_big')}</b></span></a>`;
  }
}
define('pwa-store-badge', StoreBadge);
