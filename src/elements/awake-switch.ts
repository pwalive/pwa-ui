'use client';
import { awakeStore, keepAwake } from '../core';
import { define, icon, PwaElement } from '../element';

/** Keeps the screen on: for recipes, tickets, timers and sheet music. Attribute: label. Event: pwa-awake (detail: true or false). */
export class AwakeSwitch extends PwaElement {
  static override css = `:host{display:block}
button{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:6px 2px;border:0;background:none;color:var(--_text);font-size:16px;font-weight:550;text-align:start}button[disabled]{cursor:default;color:var(--_soft)}button>span:nth-of-type(1){flex:1}
.track{flex:none;width:50px;height:30px;padding:3px;border-radius:99px;background:var(--_line);transition:background .2s}.track::before{content:"";display:block;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgb(0 0 0/.3);transition:margin .2s}
[aria-checked="true"] .track{background:var(--_accent)}[aria-checked="true"] .track::before{margin-inline-start:20px}@media (forced-colors:active){.track{border:1px solid ButtonText}.track::before{background:ButtonText}}`;
  static observedAttributes = ['label', 'theme'];
  protected override stores = [awakeStore] as never[];
  protected html() {
    const { on, supported } = awakeStore.get();
    return `<button type="button" role="switch" aria-checked="${on}" data-do="turn"${supported ? '' : ' disabled'}>${icon('screen')}<span>${supported ? this.word('label', 'awake') : this.t('awake_unsupported')}</span><span class="track"></span></button>`;
  }
  protected override async act() { this.send('awake', await keepAwake(!awakeStore.get().on)); }
}
define('pwa-awake-switch', AwakeSwitch);
