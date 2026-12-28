'use client';
import { detectDevice, install, installStore, memory, offerInstallMyself, type InstallWay } from '../core';
import { closeDialog, dialogCss, dialogHtml, openDialog } from '../dialog';
import { define, esc, icon, PwaElement, takeStage } from '../element';
import { appStore, readManifest } from '../manifest';
import type { TextKey } from '../texts';

offerInstallMyself();

const STEPS: Partial<Record<InstallWay, [string, TextKey][]>> = {
  'ios-safari': [['share', 'step_ios_share'], ['add', 'step_ios_add'], ['check', 'step_ios_confirm']],
  'ios-other': [['share', 'step_ios_other'], ['add', 'step_ios_add'], ['check', 'step_ios_confirm']],
  'mac-safari': [['menu', 'step_mac_file'], ['dock', 'step_mac_dock'], ['check', 'step_mac_confirm']],
  'android-menu': [['more', 'step_android_menu'], ['phone', 'step_android_add'], ['check', 'step_android_confirm']],
  'firefox-windows': [['window', 'step_firefox_bar'], ['check', 'step_firefox_confirm']],
  'open-browser': [['more', 'open_step_menu'], ['compass', 'open_step_browser']],
};

/**
 * Offers the app: with the browser's own install window where there is one, with drawn steps where there is none.
 *
 * Attributes: layout="card | banner", name, icon, heading, text, button, after-visits, delay (seconds),
 * snooze-days (14), manual (only opens with show()), inline (stays in the page).
 * Events: pwa-install-shown, pwa-install-accepted, pwa-install-dismissed, pwa-installed.
 */
export class InstallPrompt extends PwaElement {
  static override css = `${dialogCss}
:host{display:block}
.float{position:fixed;z-index:var(--pwa-layer,1000);inset-inline:16px;bottom:calc(16px + max(var(--pwa-tab-bar-height,0px),env(safe-area-inset-bottom)));max-width:420px;margin-inline:auto;animation:up .35s cubic-bezier(.2,.9,.3,1)}
@media (min-width:640px){.float.card{margin-inline-end:0}}
.offer{padding:18px}.top{display:flex;gap:14px;align-items:flex-start}.top>div{flex:1;min-width:0}.top p{margin-top:3px}
.app{width:56px;height:56px;flex:none;border-radius:13px;object-fit:cover;background:var(--_pale);box-shadow:0 0 0 1px rgb(0 0 0/.06)}.letter{display:grid;place-items:center;font-size:26px;font-weight:700;background:var(--_accent);color:var(--_on-accent)}
.offer .row{margin-top:16px}
.banner{display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px}.banner .app{width:42px;height:42px;border-radius:10px}.banner>div{flex:1;min-width:0}.banner h2{font-size:15px}.banner p{font-size:13.5px;line-height:1.35}
.float.banner{max-width:640px}
.head{display:flex;gap:16px;align-items:center;padding:6px 44px 0 0}.head .app{width:68px;height:68px;border-radius:16px}.head h2{font-size:21px}.head p{font-size:14px;margin-top:2px}
.shots{display:flex;gap:10px;overflow:auto;margin:20px -22px 0;padding:0 22px 4px;scroll-snap-type:x proximity;scrollbar-width:none}.shots img{height:300px;max-width:80%;border-radius:14px;border:1px solid var(--_line);scroll-snap-align:center;object-fit:cover}
.about{margin-top:16px}
.steps{list-style:none;margin-top:20px;display:grid;gap:10px}.steps li{display:flex;gap:14px;align-items:center;padding:12px 14px;border-radius:calc(var(--_radius)*.8);background:var(--_pale);font-size:15.5px;font-weight:500}
.steps .mark{background:var(--_bg);width:40px;height:40px;box-shadow:0 0 0 1px var(--_line)}
.panel .row{margin-top:22px}
`;
  static observedAttributes = ['layout', 'name', 'icon', 'heading', 'text', 'button', 'manual', 'inline', 'way', 'theme', 'snooze-days'];

  protected override stores = [installStore, appStore] as never[];
  private open = false;
  private ripe = false;
  private told = false;
  private timer = 0;

  protected override connected() {
    void readManifest();
    const visits = this.number('after-visits', 1);
    if (visits > 1) {
      let count = Number(memory.read('visits') || 0);
      try { if (!sessionStorage.getItem('pwa-ui:visit')) { sessionStorage.setItem('pwa-ui:visit', '1'); count += 1; memory.write('visits', String(count)); } } catch { /* fine */ }
      if (count < visits) return;
    }
    this.timer = window.setTimeout(() => { this.ripe = true; this.update(); }, this.number('delay', 0) * 1000);
  }
  protected override disconnected() { clearTimeout(this.timer); }

  /** How this visitor installs. The attribute `way` shows another browser's steps, for previews. */
  get method(): InstallWay { return (this.getAttribute('way') as InstallWay | null) ?? installStore.get().way; }
  /** Opens the window with the steps or the install button. */
  show() { if (this.method === 'none') return; this.open = true; this.update(); }
  /** Closes everything. */
  hide() { closeDialog(this.root); }

  protected html() {
    const { installed, ready } = installStore.get();
    const inline = this.hasAttribute('inline');
    const preview = this.hasAttribute('way');
    // Without the browser's own offer the app may be there already: then it does not ask by itself, but show() works.
    const sure = preview || this.method !== 'prompt' || ready;
    const wants = !this.hasAttribute('manual') && !this.open && this.method !== 'none' && sure && (inline || this.ripe)
      && (preview || (!installed && this.method !== 'open-browser' && !memory.snoozed('install')));
    const visible = inline ? wants : takeStage(this, wants ? 1 : 0);
    return (visible ? this.offer(inline) : '') + (this.open ? this.window() : '');
  }

  protected override drawn() {
    if (this.open) openDialog(this.root, () => { this.open = false; this.update(); this.send('closed'); });
    if (this.root.querySelector('.offer,.banner') && !this.told) { this.told = true; this.send('install-shown', { way: this.method }); }
  }

  private get app() {
    const info = appStore.get().info;
    return { name: this.getAttribute('name') ?? info?.name ?? '', icon: this.getAttribute('icon') ?? info?.icon ?? '', description: info?.description ?? '', screenshots: info?.screenshots ?? [] };
  }
  private picture() {
    const { icon: src, name } = this.app;
    return src ? `<img class="app" src="${esc(src)}" alt="">` : `<span class="app letter" aria-hidden="true">${esc([...name][0] ?? '')}</span>`;
  }
  private actionLabel() { return this.word('button', this.method === 'prompt' ? 'install_button' : 'install_how'); }

  private offer(inline: boolean) {
    const title = this.word('heading', 'install_title', { name: this.app.name });
    const words = this.word('text', 'install_text');
    if (this.getAttribute('layout') === 'banner') {
      return `<section class="card banner${inline ? '' : ' float'}" aria-label="${title}">${this.picture()}<div><h2>${title}</h2><p>${words}</p></div><button type="button" class="b" data-do="install">${this.actionLabel()}</button><button type="button" class="x" data-do="later" aria-label="${this.t('close')}">${icon('close')}</button></section>`;
    }
    return `<section class="card offer${inline ? '' : ' float'}" aria-label="${title}"><div class="top">${this.picture()}<div><h2>${title}</h2><p>${words}</p></div></div><div class="row"><button type="button" class="b" data-do="install">${icon('download')}${this.actionLabel()}</button><button type="button" class="b bare" data-do="later">${this.t('not_now')}</button></div></section>`;
  }

  private window() {
    const { name, description, screenshots } = this.app;
    const way = this.method;
    const steps = STEPS[way];
    const outside = way === 'open-browser';
    const title = outside ? this.t('open_title') : this.word('heading', 'install_title', { name });
    const { inApp } = detectDevice();
    const line = outside ? (inApp && inApp !== 'app' ? this.t('open_text', { app: inApp }) : this.t('open_text_any')) : this.t('install_free');
    const shots = screenshots.filter((shot) => shot.wide === (innerWidth > innerHeight)).slice(0, 5);
    return dialogHtml(`<div class="head">${this.picture()}<div><h2>${title}</h2><p>${line}</p></div></div>
${!steps && shots.length ? `<div class="shots" tabindex="0" role="group" aria-label="${esc(name)}">${shots.map((shot) => `<img src="${esc(shot.src)}" alt="${esc(shot.label)}">`).join('')}</div>` : ''}
${steps ? `<ol class="steps">${steps.map(([picture, key]) => `<li><span class="mark">${icon(picture)}</span><span>${this.t(key)}</span></li>`).join('')}</ol>` : `<p class="about">${this.hasAttribute('text') ? this.word('text', 'install_text') : esc(description) || this.t('install_text')}</p>`}
<div class="row">${way === 'prompt' ? `<button type="button" class="b" data-do="install">${icon('download')}${this.actionLabel()}</button>` : outside ? `<button type="button" class="b" data-do="copy">${icon('link')}<span aria-live="polite">${this.t('open_copy')}</span></button>` : `<button type="button" class="b" data-do="close">${this.t('got_it')}</button>`}</div>`, { close: this.t('close'), name: title });
  }

  protected override async act(name: string, button: HTMLElement) {
    if (name === 'close') { this.hide(); return; }
    if (name === 'copy') {
      let done = false;
      try { await navigator.clipboard.writeText(location.href); done = true; } catch { /* said below */ }
      button.querySelector('span')!.textContent = this.plain(done ? 'copied' : 'copy_failed');
      return;
    }
    if (name === 'later') { this.later(); return; }
    if (this.method !== 'prompt') { this.show(); return; }
    const answer = await install();
    if (this.open) this.hide();
    if (answer === 'accepted') this.send('install-accepted');
    else if (answer === 'dismissed') this.later();
  }
  private later() {
    memory.snooze('install', this.number('snooze-days', 14));
    this.send('install-dismissed');
    this.update();
  }
}
define('pwa-install-prompt', InstallPrompt);
