'use client';
import { memory, pushStore, refreshPush, turnOffPush, turnOnPush, type PushStatus } from '../core';
import { define, esc, icon, PwaElement, takeStage } from '../element';
import type { InstallButton } from './install-button';
import './install-button';

/**
 * Asks in your own words first. The browser's question comes only after a yes, because a "Block" there is final.
 *
 * Attributes: public-key (VAPID), save (your address, gets { subscription, topics }), topics="orders:Order updates,news:News",
 * heading, text, button, snooze-days (30), float (a card at the edge of the screen), settings (stays visible, with "Turn Off"), state (preview).
 * Events: pwa-push-on (detail: subscription, topics), pwa-push-off, pwa-push-blocked, pwa-push-dismissed, pwa-push-error.
 */
export class PushPrompt extends PwaElement {
  static override css = `:host{display:block}
.box{display:flex;gap:14px;align-items:flex-start;padding:18px}.box>div{flex:1;min-width:0}.box p{margin-top:3px}.row{margin-top:14px}
.float{position:fixed;z-index:var(--pwa-layer,1000);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));max-width:420px;margin-inline:auto;animation:up .35s cubic-bezier(.2,.9,.3,1)}
@media (min-width:640px){.float{margin-inline-end:0}}
fieldset{margin:14px 0 0;padding:0;border:0;display:grid;gap:2px}legend{padding:0 0 4px;font-size:14px;font-weight:600}label{display:flex;align-items:center;gap:10px;min-height:40px;font-size:15px;cursor:pointer}
input{width:20px;height:20px;margin:0;accent-color:var(--_accent)}.bad{color:var(--_bad)}.good{color:var(--_good)}`;
  static observedAttributes = ['public-key', 'save', 'topics', 'heading', 'text', 'button', 'float', 'settings', 'state', 'theme'];
  protected override stores = [pushStore] as never[];
  private busy = false;
  private failed = false;
  private unwanted = new Set<string>();

  protected override connected() { if (!this.hasAttribute('state')) void refreshPush(); }

  private get status() { return (this.getAttribute('state') as PushStatus | null) ?? pushStore.get().status; }

  protected html() {
    const status = this.status;
    const settings = this.hasAttribute('settings');
    const ask = (status === 'off' || status === 'install-first') && (settings || this.hasAttribute('state') || !memory.snoozed('push'));
    const wants = ask || ((settings || this.hasAttribute('state')) && (status === 'on' || status === 'blocked'));
    const float = this.hasAttribute('float');
    if (!(float ? takeStage(this, wants ? 2 : 0) : wants)) return '';
    const card = (picture: string, title: string, words: string, more = '', tone = '') => `<section class="card box${float ? ' float' : ''}"><span class="mark ${tone}">${icon(picture)}</span><div><h2>${title}</h2><p>${words}</p>${more}</div></section>`;
    const later = settings ? '' : `<button type="button" class="b bare" data-do="later">${this.t('not_now')}</button>`;
    if (status === 'on') return card('bell', this.t('push_on_title'), this.t('push_on_text'), `<div class="row"><button type="button" class="b quiet" data-do="off">${this.t('push_off')}</button></div>`, 'good');
    if (status === 'blocked') return card('belloff', this.t('push_blocked_title'), this.t('push_blocked_text'));
    if (status === 'install-first') return card('phone', this.t('push_install_title'), this.t('push_install_text'), `<div class="row"><pwa-install-button${this.hasAttribute('state') ? ' way="ios-safari"' : ''}${this.hasAttribute('data-dark') ? ' theme="dark"' : ' theme="light"'} lang="${esc(this.language)}"></pwa-install-button>${later}</div>`);
    return card('bell', this.word('heading', 'push_title'), this.word('text', 'push_text'),
      `${this.topicList.length ? `<fieldset><legend>${this.t('push_topics')}</legend>${this.topicList.map(([id, label]) => `<label><input type="checkbox" value="${esc(id)}"${this.unwanted.has(id) ? '' : ' checked'}>${esc(label)}</label>`).join('')}</fieldset>` : ''}
<div class="row"><button type="button" class="b" data-do="on"${this.busy ? ' disabled' : ''}>${this.busy ? this.t('push_working') : this.word('button', 'push_button')}</button>${later}</div>${this.failed ? `<p class="bad" role="alert">${this.t('push_failed')}</p>` : ''}`);
  }
  private get topicList() { return (this.getAttribute('topics') ?? '').split(',').filter((item) => item.trim()).map((item) => { const [id = '', ...label] = item.trim().split(':'); return [id.trim(), label.join(':').trim() || id.trim()] as const; }); }

  protected override async act(name: string) {
    if (name === 'later') { memory.snooze('push', this.number('snooze-days', 30)); this.send('push-dismissed'); this.update(); return; }
    if (this.hasAttribute('state')) return;
    const save = this.getAttribute('save') ?? undefined;
    if (name === 'off') { await turnOffPush(save ? { save } : {}); this.send('push-off'); return; }
    const topics = [...this.root.querySelectorAll<HTMLInputElement>('input:checked')].map((box) => box.value);
    this.unwanted = new Set(this.topicList.map(([id]) => id).filter((id) => !topics.includes(id)));
    this.failed = false;
    try {
      const work = turnOnPush({ key: this.getAttribute('public-key') ?? '', topics, ...(save ? { save } : {}) });       // first, while the click still counts
      this.busy = true;
      this.update();
      const { status, subscription } = await work;
      if (status === 'on') this.send('push-on', { subscription, topics });
      else if (status === 'blocked') this.send('push-blocked');
    } catch (error) { this.failed = true; this.send('push-error', error); }
    this.busy = false;
    this.update();
  }
}
define('pwa-push-prompt', PushPrompt);
export type { InstallButton };
