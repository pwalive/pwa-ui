'use client';
import { share } from '../core';
import { define, icon, PwaElement } from '../element';

/**
 * Opens the share window of the device. Where there is none, it copies the link and says so.
 *
 * Attributes: url (this page), heading (title of the share), text, label, icon-only, quiet.
 * Event: pwa-share (detail: 'shared' or 'copied').
 */
export class ShareButton extends PwaElement {
  static override css = ':host{display:inline-block}.round{width:44px;padding:0;border-radius:50%}';
  static observedAttributes = ['url', 'heading', 'text', 'label', 'icon-only', 'quiet', 'theme'];
  private said: 'copied' | 'copy_failed' | null = null;
  private timer = 0;

  protected html() {
    const small = this.hasAttribute('icon-only');
    const label = this.said ? this.t(this.said) : this.word('label', 'share');
    return `<button type="button" class="b${this.hasAttribute('quiet') ? ' quiet' : ''}${small ? ' round' : ''}" data-do="share"${small ? ` aria-label="${label}" title="${label}"` : ''}>${icon(this.said === 'copied' ? 'check' : 'share')}${small ? '' : `<span>${label}</span>`}</button><span class="sr" role="status">${this.said ? label : ''}</span>`;
  }
  protected override async act() {
    const { title, text, url } = { title: this.getAttribute('heading') ?? document.title, text: this.getAttribute('text') ?? undefined, url: this.getAttribute('url') ?? undefined };
    const answer = await share({ title, ...(text ? { text } : {}), ...(url ? { url } : {}) });
    if (answer === 'shared' || answer === 'copied') this.send('share', answer);
    if (answer !== 'copied' && answer !== 'failed') return;
    this.said = answer === 'copied' ? 'copied' : 'copy_failed';
    this.update();
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => { this.said = null; this.update(); }, 2500);
  }
}
define('pwa-share-button', ShareButton);
