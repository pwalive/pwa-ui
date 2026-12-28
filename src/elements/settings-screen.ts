'use client';
import { applyUpdate, awakeStore, checkForUpdate, detectDevice, installStore, keepAwake, pushStore, readStorage, refreshPush, share, turnOffPush, turnOnPush, updateStore, type StorageState } from '../core';
import { define, esc, fileSize, icon, PwaElement } from '../element';
import { appStore, readManifest } from '../manifest';
import { startInstall } from './install-button';
import type { PhoneLink } from './phone-link';
import './phone-link';
import './theme-switch';

/**
 * The settings of an installed app in one element. Each line is there only when it can do something on this device.
 *   <pwa-settings-screen version="1.4.0" public-key="…" save="/api/subscriptions"><a href="/privacy">Privacy</a></pwa-settings-screen>
 *
 * Lines: install, phone, notifications, theme, awake, storage, update, share. Your own links and buttons go inside and become lines too.
 * Attributes: only="theme,update" (just these), without="awake", version, name, icon, public-key and save (for notifications), state="all" (preview).
 * Events: pwa-install-accepted, pwa-push-on, pwa-push-off, pwa-push-blocked, pwa-push-error, pwa-awake, pwa-theme, pwa-share,
 * pwa-storage-protected, pwa-update-accepted (preventDefault() to save work first).
 */
export class SettingsScreen extends PwaElement {
  static override css = `:host{display:block;max-width:560px}
.app{display:flex;align-items:center;gap:16px;padding:4px 4px 18px}.app img,.letter{width:60px;height:60px;flex:none;border-radius:14px;object-fit:cover;background:var(--_pale);box-shadow:0 0 0 1px rgb(0 0 0/.06)}.letter{display:grid;place-items:center;font-size:27px;font-weight:700;background:var(--_accent);color:var(--_on-accent)}.app h2{font-size:22px}
.group{margin-bottom:16px;overflow:hidden;box-shadow:none}.group:last-child{margin-bottom:0}
.line,::slotted(a),::slotted(button){display:flex;align-items:center;gap:14px;width:100%;min-height:58px;padding:9px 16px;box-sizing:border-box;border:0;background:none;color:var(--_text);font-size:16px;text-align:start}
.line+.line{border-top:1px solid var(--_line)}button.line:hover{background:var(--_pale)}button.line[disabled]{cursor:default}.line:focus-visible{outline-offset:-3px}
.line>.i:first-child{color:var(--_link)}.words{flex:1;min-width:0}.words b{display:block;font-weight:550;overflow-wrap:anywhere}.words p{font-size:14px;line-height:1.35;margin-top:1px}.words p.bad{color:var(--_bad)}
.next{color:var(--_soft);width:18px;height:18px}:host(:dir(rtl)) .next{transform:scaleX(-1)}
.track{flex:none;width:50px;height:30px;padding:3px;border-radius:99px;background:var(--_soft);transition:background .2s}.track::before{content:"";display:block;width:24px;height:24px;border-radius:50%;background:#fff;transition:margin .2s}
[aria-checked="true"] .track{background:var(--_accent)}[aria-checked="true"] .track::before{margin-inline-start:20px}@media (forced-colors:active){.track{border:1px solid ButtonText}.track::before{background:ButtonText}}
.small{min-height:36px;padding:5px 13px;font-size:14.5px;flex:none}.wrap{flex-wrap:wrap}.wrap .words{flex-basis:80px}
::slotted(a),::slotted(button){text-decoration:none!important;color:var(--_text)!important;font-family:var(--_font);font-weight:550;border-top:1px solid var(--_line)!important;margin-top:-1px;cursor:pointer}::slotted(a)::after{content:"";box-sizing:border-box;flex:none;width:8.500px;height:8.500px;margin-inline:auto 5px;border:solid var(--_soft);border-width:1.500px 1.500px 0 0;transform:rotate(45deg)}:host(:dir(rtl)) ::slotted(a)::after{transform:rotate(-135deg)}::slotted(:hover){background:var(--_pale)}::slotted(:focus-visible){outline:3px solid var(--_link);outline-offset:-3px}`;
  static observedAttributes = ['only', 'without', 'version', 'name', 'icon', 'public-key', 'save', 'state', 'theme'];
  protected override stores = [installStore, pushStore, awakeStore, updateStore, appStore] as never[];
  private data: StorageState | null = null;
  private news: '' | 'working' | 'current' | 'failed' = '';
  private said: 'copied' | 'copy_failed' | null = null;
  private busy = false;
  private failed = false;
  private worker = false;
  private trying = false;                                                         // the switch of a preview

  protected override connected() {
    void readManifest();
    void refreshPush();
    void readStorage().then((data) => { this.data = data; this.update(); });
    if ('serviceWorker' in navigator) void navigator.serviceWorker.getRegistration().then((found) => { this.worker = Boolean(found); this.update(); });
    this.root.addEventListener('slotchange', () => this.update());
  }

  private has(line: string) {
    const list = (attribute: string) => (this.getAttribute(attribute) ?? '').split(',').map((item) => item.trim());
    return this.hasAttribute('only') ? list('only').includes(line) : !list('without').includes(line);
  }
  private line(name: string, picture: string, words: string, more = '', end = icon('next').replace('class="i"', 'class="i next"')) {
    return `<button type="button" class="line" data-do="${name}">${icon(picture)}<span class="words"><b>${words}</b>${more ? `<p aria-live="polite">${more}</p>` : ''}</span>${end}</button>`;
  }
  private turn(name: string, picture: string, words: string, on: boolean, more = '', bad = false, off = false) {
    return `<button type="button" class="line" role="switch" aria-checked="${on}" data-do="${name}"${off ? ' disabled' : ''}>${icon(picture)}<span class="words"><b>${words}</b>${more ? `<p${bad ? ' class="bad" role="alert"' : ''}>${more}</p>` : ''}</span><span class="track"></span></button>`;
  }
  private fact(picture: string, words: string, more: string, end = '') {
    return `<div class="line wrap">${icon(picture)}<div class="words"><b>${words}</b>${more ? `<p>${more}</p>` : ''}</div>${end}</div>`;
  }

  protected html() {
    const all = this.getAttribute('state') === 'all';
    const { info } = appStore.get();
    const name = this.getAttribute('name') ?? info?.name ?? '';
    const src = this.getAttribute('icon') ?? info?.icon ?? '';
    const version = this.getAttribute('version');
    const app = `<div class="app">${src ? `<img src="${esc(src)}" alt="">` : `<span class="letter" aria-hidden="true">${esc([...name][0] ?? '')}</span>`}<div><h2>${esc(name)}</h2>${version ? `<p>${this.t('version', { version })}</p>` : ''}</div></div>`;
    const look = `theme="${this.look}" lang="${esc(this.language)}"`;

    const { way, installed, ready, known } = installStore.get();
    const { os } = detectDevice();
    const phone = os === 'ios' || os === 'android';
    const get = [
      this.has('install') && (all || (way !== 'none' && !installed)) ? known && !ready && way === 'prompt' && !all ? this.line('install', 'open', this.t('install_open')) : this.line('install', 'download', this.t('install_button'), this.t('install_free')) : '',
      this.has('phone') && (all || !phone) ? this.line('phone', 'phone', this.t('phone_title')) : '',
    ];
    const { status } = pushStore.get();
    const { on, supported } = awakeStore.get();
    const use = [
      this.has('notifications') ? this.push(all ? 'off' : status, all) : '',
      this.has('theme') ? this.fact('sun', this.t('theme'), '', `<pwa-theme-switch icons-only ${look}></pwa-theme-switch>`) : '',
      this.has('awake') && supported ? this.turn('awake', 'screen', this.t('awake'), on) : '',
    ];
    const { state } = updateStore.get();
    const waits = state === 'ready' || state === 'reload';
    const more = this.news === 'working' || state === 'working' ? this.t(state === 'working' ? 'update_working' : 'checking') : this.news === 'current' ? this.t('version_newest') : this.news === 'failed' ? this.t('push_failed') : '';
    const care = [
      this.has('storage') && this.data ? this.fact('disk', this.t('storage_title'), `${this.t('storage_used', { used: fileSize(this.data.used, this.language), quota: fileSize(this.data.quota, this.language) })}. ${this.t(this.data.safe ? 'storage_safe' : 'storage_unsafe')}.`, this.data.safe ? '' : `<button type="button" class="b quiet small" data-do="protect">${this.t('storage_protect')}</button>`) : '',
      this.has('update') && (all || this.worker) ? waits ? this.fact('sparkles', this.t('update_title'), this.t('update_text'), `<button type="button" class="b small" data-do="restart">${this.t('update_button')}</button>`) : this.line('update', 'refresh', this.t('update_check'), more) : '',
      this.has('share') ? this.line('share', 'share', this.t('share_app'), this.said ? this.t(this.said) : '') : '',
    ];
    const group = (lines: string[]) => { const inside = lines.join(''); return inside ? `<section class="card group">${inside}</section>` : ''; };
    return `${this.has('app') ? app : ''}${group(get)}${group(use)}${group(care)}${this.childElementCount ? '<section class="card group"><slot></slot></section>' : ''}`;
  }
  private push(status: string, preview: boolean) {
    if ((!preview && !this.getAttribute('public-key')) || status === 'unknown' || status === 'unsupported') return '';
    const title = this.t('push_name');
    if (status === 'blocked') return this.fact('belloff', title, this.t('push_blocked_text'));
    if (status === 'install-first') return this.fact('bell', title, this.t('push_install_text'));
    return this.turn('push', 'bell', title, preview ? this.trying : status === 'on', this.failed ? this.t('push_failed') : this.busy ? this.t('push_working') : '', this.failed, this.busy);
  }

  protected override async act(name: string) {
    const all = this.getAttribute('state') === 'all';
    if (name === 'install') {
      const { known } = installStore.get();
      const answer = await startInstall({ language: this.language, look: this.look, way: all ? 'ios-safari' : null });
      if (answer === 'accepted' && !known) this.send('install-accepted');
    } else if (name === 'phone') {
      const link = document.createElement('pwa-phone-link') as PhoneLink;
      for (const [key, value] of [['manual', ''], ['always', ''], ['theme', this.look], ['url', appStore.get().info?.start || location.href]] as const) link.setAttribute(key, value);
      link.lang = this.language;
      link.addEventListener('pwa-closed', () => link.remove());
      document.body.append(link);
      link.show();
    } else if (name === 'push') {
      if (all) { this.trying = !this.trying; this.update(); return; }
      await this.turnPush();
    } else if (name === 'awake') this.send('awake', await keepAwake(!awakeStore.get().on));
    else if (name === 'protect') {
      if (await navigator.storage.persist?.()) this.send('storage-protected');
      this.data = await readStorage();
      this.update();
    } else if (name === 'update') {
      if (this.news === 'working') return;
      this.news = 'working';
      this.update();
      const answer = await checkForUpdate();
      this.news = answer === 'failed' ? 'failed' : answer === 'ready' ? '' : 'current';
      this.update();
    } else if (name === 'restart') {
      if (this.send('update-accepted')) applyUpdate();
    } else if (name === 'share') {
      const { info } = appStore.get();
      const answer = await share({ title: this.getAttribute('name') ?? info?.name ?? document.title, url: info?.start || location.href });
      if (answer === 'shared' || answer === 'copied') this.send('share', answer);
      this.said = answer === 'copied' ? 'copied' : answer === 'failed' ? 'copy_failed' : null;
      this.update();
    }
  }
  private async turnPush() {
    const save = this.getAttribute('save') ?? undefined;
    this.failed = false;
    if (pushStore.get().status === 'on') { await turnOffPush(save ? { save } : {}); this.send('push-off'); return; }
    try {
      const work = turnOnPush({ key: this.getAttribute('public-key') ?? '', ...(save ? { save } : {}) });        // first, while the click still counts
      this.busy = true;
      this.update();
      const { status, subscription } = await work;
      if (status === 'on') this.send('push-on', { subscription, topics: [] });
      else if (status === 'blocked') this.send('push-blocked');
    } catch (error) { this.failed = true; this.send('push-error', error); }
    this.busy = false;
    this.update();
  }
}
define('pwa-settings-screen', SettingsScreen);
