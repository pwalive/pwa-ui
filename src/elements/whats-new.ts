'use client';
import { memory } from '../core';
import { closeDialog, dialogCss, dialogHtml, openDialog } from '../dialog';
import { define, esc, icon, isIcon, PwaElement, takeStage } from '../element';
import { appStore, readManifest } from '../manifest';

interface News { title: string; text?: string; icon?: string; image?: string }
interface Release { version: string; date?: string; items: News[] }

/**
 * Shows once after an update what is new. New visitors see nothing: for them everything is new.
 *   <pwa-whats-new version="1.4.0"><p>You can now …</p></pwa-whats-new>   or   <pwa-whats-new src="/news.json">
 *
 * The file has one release or a list, newest first: { "version": "1.4.0", "date": "2027-01-05", "items": [{ "icon": "moon", "title": "…", "text": "…" }] }.
 * People who missed some versions see up to three of them.
 *
 * Attributes: version, src, heading, text, button, layout="card | window", manual (only opens with show()), inline, state="new" (preview).
 * Events: pwa-news-shown, pwa-news-seen, pwa-closed. Method: show(), for a link in your settings.
 */
export class WhatsNew extends PwaElement {
  static override css = `${dialogCss}:host{display:block}
.box{display:flex;gap:14px;align-items:flex-start;padding:16px}.box>div{flex:1;min-width:0}.box p{margin-top:2px}.row{margin-top:12px}
.float{position:fixed;z-index:var(--pwa-layer,1000);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));max-width:420px;margin-inline:auto;animation:up .35s cubic-bezier(.2,.9,.3,1)}
@media (min-width:640px){.float{margin-inline-end:0}}
.window h2{font-size:23px;padding-inline-end:40px}.window h3{margin:20px 0 0;font-size:14px;font-weight:600;color:var(--_soft)}.window ul{list-style:none;margin-top:18px;display:grid;gap:18px}.window h3+ul{margin-top:10px}
.window li{display:flex;gap:14px;align-items:flex-start}.window li.big{flex-direction:column;gap:10px}.window li>div{flex:1;min-width:0}.window b{display:block;font-size:16.5px;font-weight:650;overflow-wrap:anywhere}.window li p{margin-top:2px}.window img{width:100%;border-radius:calc(var(--_radius)*.8);border:1px solid var(--_line)}
.own{margin-top:14px}.window .b{width:100%;margin-top:24px}`;
  static observedAttributes = ['version', 'src', 'heading', 'text', 'button', 'layout', 'manual', 'inline', 'state', 'theme'];
  protected override stores = [appStore] as never[];
  private releases: Release[] = [];
  private open = false;
  private fresh = false;
  private told = false;
  private asked = '';

  protected override connected() { void readManifest(); void this.load(); }
  override attributeChangedCallback() { super.attributeChangedCallback(); if (this.isConnected) void this.load(); }

  private get newest() { return this.getAttribute('version') ?? this.releases[0]?.version ?? ''; }
  private async load() {
    const src = this.getAttribute('src') ?? '';
    const wanted = `${src} ${this.getAttribute('version') ?? ''}`;
    if (wanted === this.asked) return;
    this.asked = wanted;
    if (src) {
      try {
        const file = await (await fetch(src)).json() as Release | Release[];
        this.releases = (Array.isArray(file) ? file : [file]).filter((item) => item?.version && Array.isArray(item.items));
      } catch { this.releases = []; }
    }
    const seen = memory.read('news');
    if (!this.newest || (src && !this.releases.length)) return;
    if (seen === null && !this.hasAttribute('state')) { memory.write('news', this.newest); return; }          // a new visitor
    this.fresh = seen !== this.newest;
    const place = this.releases.findIndex((item) => item.version === seen);
    if (this.fresh) this.releases = this.releases.slice(0, place > 0 ? Math.min(3, place) : 1);
    if (this.fresh && this.getAttribute('layout') === 'window' && !this.hasAttribute('manual') && !this.hasAttribute('inline') && !document.querySelector('dialog:modal')) this.show();
    this.update();
  }

  /** Opens the window. */
  show() { this.open = true; this.see(); this.send('news-shown'); this.update(); }
  hide() { closeDialog(this.root); }
  private see() {
    if (!this.fresh || this.hasAttribute('state')) return;
    this.fresh = false;
    if (this.newest) memory.write('news', this.newest);
    this.send('news-seen', this.newest);
  }

  protected html() {
    const inline = this.hasAttribute('inline');
    const wants = (this.fresh || this.hasAttribute('state')) && !this.open && !this.hasAttribute('manual') && this.getAttribute('layout') !== 'window';
    const card = inline ? wants : takeStage(this, wants ? 2.5 : 0);
    return (card ? this.card(inline) : '') + (this.open ? this.window() : '');
  }
  private card(inline: boolean) {
    const name = appStore.get().info?.name ?? '';
    const words = this.newest ? this.t('news_text', { name, version: this.newest }) : '';
    return `<section class="card box${inline ? '' : ' float'}" role="status"><span class="mark">${icon('sparkles')}</span><div><h2>${this.word('heading', 'news_title')}</h2><p>${this.hasAttribute('text') ? this.word('text', 'news_title') : words}</p>
<div class="row"><button type="button" class="b" data-do="show">${this.word('button', 'news_button')}</button><button type="button" class="b bare" data-do="later">${this.t('not_now')}</button></div></div></section>`;
  }
  private window() {
    const title = this.word('heading', 'news_title');
    const shown = this.releases.slice(0, 3);
    const lists = shown.map(({ version, date, items }) => {
      const day = new Date(date ?? '');
      const line = [this.t('version', { version }), Number.isNaN(+day) ? '' : esc(day.toLocaleDateString(this.language, { dateStyle: 'medium' }))].filter(Boolean).join(' · ');
      return `${line ? `<h3>${line}</h3>` : ''}<ul>${items.map((item) => `<li${item.image ? ' class="big"' : ''}>${item.image ? `<img src="${esc(new URL(item.image, new URL(this.getAttribute('src') ?? '', location.href)).href)}" alt="">` : `<span class="mark">${icon(item.icon && isIcon(item.icon) ? item.icon : 'sparkles')}</span>`}<div><b>${esc(item.title)}</b>${item.text ? `<p>${esc(item.text)}</p>` : ''}</div></li>`).join('')}</ul>`;
    }).join('');
    return dialogHtml(`<div class="window"><h2>${title}</h2>${lists}<div class="own"><slot></slot></div><button type="button" class="b" data-do="close">${this.t('got_it')}</button></div>`, { close: this.t('close'), name: title });
  }
  protected override drawn() {
    if (this.open) openDialog(this.root, () => { this.open = false; this.update(); this.send('closed'); });
    else if (this.root.querySelector('.box') && !this.told) { this.told = true; this.send('news-shown'); }
  }
  protected override act(name: string) {
    if (name === 'show') this.show();
    else if (name === 'close') this.hide();
    else { this.see(); this.update(); }
  }
}
define('pwa-whats-new', WhatsNew);
