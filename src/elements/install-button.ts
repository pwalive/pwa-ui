'use client';
import { install, installStore, offerInstallMyself, type InstallWay } from '../core';
import { define, icon, PwaElement } from '../element';
import type { InstallPrompt } from './install-prompt';
import './install-prompt';

offerInstallMyself();

/**
 * A button for the menu or settings. It is not there when the app cannot be installed, so it never does nothing.
 *
 * Attributes: label, quiet (outline), show-installed (says "Installed" in the app), way (preview).
 * Events: pwa-install-accepted, pwa-install-dismissed.
 */
export class InstallButton extends PwaElement {
  static override css = ':host{display:inline-block}.done{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--_good);font-weight:600;font-size:15px}';
  static observedAttributes = ['label', 'quiet', 'show-installed', 'way', 'theme'];
  protected override stores = [installStore] as never[];

  protected html() {
    const { way, installed } = installStore.get();
    const mine = this.getAttribute('way') as InstallWay | null;
    if (installed && !mine) return this.hasAttribute('show-installed') ? `<span class="done">${icon('check')}${this.t('installed')}</span>` : '';
    if ((mine ?? way) === 'none') return '';
    return `<button type="button" class="b${this.hasAttribute('quiet') ? ' quiet' : ''}" data-do="install">${icon('download')}${this.word('label', 'install_button')}</button>`;
  }

  protected override async act() {
    const mine = this.getAttribute('way');
    if (!mine || mine === 'prompt') {
      const answer = await install();
      if (answer !== 'unavailable') { this.send(answer === 'accepted' ? 'install-accepted' : 'install-dismissed'); return; }
    }
    // No window from the browser: show the steps in the page's own prompt, or in a new one.
    let prompt = mine ? null : document.querySelector<InstallPrompt>('pwa-install-prompt');
    if (!prompt) {
      prompt = document.createElement('pwa-install-prompt') as InstallPrompt;
      prompt.setAttribute('manual', '');
      if (mine) prompt.setAttribute('way', mine);
      const theme = this.getAttribute('theme');
      if (theme) prompt.setAttribute('theme', theme);
      prompt.lang = this.language;
      const box = prompt;
      box.addEventListener('pwa-closed', () => box.remove());
      document.body.append(prompt);
    }
    prompt.show();
  }
}
define('pwa-install-button', InstallButton);
