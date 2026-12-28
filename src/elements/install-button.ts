'use client';
import { install, installStore, offerInstallMyself, type InstallWay } from '../core';
import { define, icon, PwaElement } from '../element';
import { readManifest } from '../manifest';
import type { InstallPrompt } from './install-prompt';
import './install-prompt';

offerInstallMyself();

/** Opens the browser's window or the drawn steps, in the language and look of `host`. Call it from a click. */
export async function startInstall(host: { language: string; look: string; way?: InstallWay | null }): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const { way = null } = host;
  if (!way || way === 'prompt') {
    const answer = await install();
    if (answer !== 'unavailable') return answer;
    if (!way && installStore.get().way === 'none') return answer;                 // the browser refused, and there are no steps for it
  }
  // No window from the browser: show the steps in the page's own prompt, or in a new one.
  let prompt = way ? null : document.querySelector<InstallPrompt>('pwa-install-prompt');
  if (!prompt) {
    prompt = document.createElement('pwa-install-prompt') as InstallPrompt;
    prompt.setAttribute('manual', '');
    prompt.setAttribute('theme', host.look);
    if (way) prompt.setAttribute('way', way);
    prompt.lang = host.language;
    const box = prompt;
    box.addEventListener('pwa-closed', () => box.remove());
    document.body.append(prompt);
  }
  prompt.show();
  return 'unavailable';
}

/**
 * A button for the menu or settings. It is not there when the app cannot be installed, so it never does nothing.
 *
 * In Chrome and Edge from 158 on computers it is there from the start, stays after a "no", and says "Open the App" once
 * the app was installed. This needs an `id` in your manifest.
 *
 * Attributes: label, quiet (outline), show-installed (says "Installed" in the app), way (preview).
 * Events: pwa-install-accepted, pwa-install-dismissed.
 */
export class InstallButton extends PwaElement {
  static override css = ':host{display:inline-block}.done{display:inline-flex;align-items:center;gap:8px;min-height:44px;color:var(--_good);font-weight:600;font-size:15px}';
  static observedAttributes = ['label', 'quiet', 'show-installed', 'way', 'theme'];
  protected override stores = [installStore] as never[];

  protected override connected() { if (!this.hasAttribute('way')) void readManifest(); }

  protected html() {
    const { way, installed, ready, known } = installStore.get();
    const mine = this.getAttribute('way') as InstallWay | null;
    if (installed && !mine) return this.hasAttribute('show-installed') ? `<span class="done">${icon('check')}${this.t('installed')}</span>` : '';
    if ((mine ?? way) === 'none') return '';
    const open = !mine && way === 'prompt' && known && !ready;
    return `<button type="button" class="b${this.hasAttribute('quiet') ? ' quiet' : ''}" data-do="install">${icon(open ? 'open' : 'download')}${open ? this.t('install_open') : this.word('label', 'install_button')}</button>`;
  }

  protected override async act() {
    const { known } = installStore.get();
    const answer = await startInstall({ language: this.language, look: this.look, way: this.getAttribute('way') as InstallWay | null });
    if (answer === 'dismissed') this.send('install-dismissed');
    if (answer === 'accepted' && !known) this.send('install-accepted');             // else it was only opened
  }
}
define('pwa-install-button', InstallButton);
