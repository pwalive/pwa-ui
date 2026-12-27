'use client';
import { closeDialog, dialogCss, openDialog } from '../dialog';
import { define, icon, PwaElement } from '../element';

/**
 * A window for your own content. Comes from the bottom on phones, can be pulled down, sits in the middle on wide screens.
 *   <pwa-sheet id="filter" heading="Filter">…</pwa-sheet>   document.querySelector('#filter').show()
 *
 * Attributes: heading, open. Any element inside with data-close closes it. Events: pwa-opened, pwa-closed.
 */
export class Sheet extends PwaElement {
  static override css = `${dialogCss}:host{display:contents}h2{font-size:20px;padding-inline-end:40px;margin-bottom:12px}`;
  static observedAttributes = ['heading', 'open', 'theme'];
  private readonly inside = (event: Event) => { if ((event.target as Element).closest('[data-close]')) this.hide(); };
  protected override connected() { this.addEventListener('click', this.inside); }
  protected override disconnected() { this.removeEventListener('click', this.inside); }

  show() { this.setAttribute('open', ''); }
  hide() { closeDialog(this.root); }

  protected html() {
    if (!this.hasAttribute('open')) return '';
    const name = this.word('heading', 'menu');
    return `<dialog aria-label="${name}"><div class="panel" tabindex="-1" autofocus><div class="grip"></div><button type="button" class="x" data-do="close" aria-label="${this.t('close')}">${icon('close')}</button><div class="body">${this.hasAttribute('heading') ? `<h2>${name}</h2>` : ''}<slot></slot></div></div></dialog>`;
  }
  protected override drawn() {
    if (!this.hasAttribute('open')) return;
    openDialog(this.root, () => { this.removeAttribute('open'); this.send('closed'); });
    this.send('opened');
  }
  protected override act() { this.hide(); }
}
define('pwa-sheet', Sheet);
