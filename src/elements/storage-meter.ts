'use client';
import { readStorage, type StorageState } from '../core';
import { define, icon, PwaElement } from '../element';

/**
 * Shows how much the app keeps on this device, and lets people protect it from being cleared.
 * Attribute: heading. Method: refresh(). Event: pwa-storage-protected.
 */
export class StorageMeter extends PwaElement {
  static override css = `:host{display:block}.box{padding:18px}.top{display:flex;gap:14px;align-items:center}
progress{width:100%;height:9px;margin:16px 0 12px;appearance:none;border:0;border-radius:9px;overflow:hidden;background:var(--_pale);display:block}progress::-webkit-progress-bar{background:var(--_pale)}progress::-webkit-progress-value{background:var(--_link);border-radius:9px}progress::-moz-progress-bar{background:var(--_link);border-radius:9px}
.row{justify-content:space-between}.safe{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--_soft);flex:1 1 180px}.safe .i{width:19px;height:19px}.ok .i{color:var(--_good)}`;
  static observedAttributes = ['heading', 'theme'];
  private data: StorageState | null = null;
  protected override connected() { void this.refresh(); }
  async refresh() { this.data = await readStorage(); this.update(); }
  private size(bytes: number) {
    const step = bytes >= 1e9 ? [1e9, 'gigabyte'] as const : bytes >= 1e6 ? [1e6, 'megabyte'] as const : [1e3, 'kilobyte'] as const;
    return new Intl.NumberFormat(this.language, { style: 'unit', unit: step[1], unitDisplay: 'short', maximumFractionDigits: bytes / step[0] < 10 ? 1 : 0 }).format(bytes / step[0]);
  }
  protected html() {
    if (!this.data) return '';
    const { used, quota, safe } = this.data;
    const words = this.t('storage_used', { used: this.size(used), quota: this.size(quota) });
    return `<section class="card box"><div class="top"><span class="mark">${icon('disk')}</span><div><h2>${this.word('heading', 'storage_title')}</h2><p>${words}</p></div></div>
<progress max="100" value="${Math.max(used ? 1 : 0, quota ? used / quota * 100 : 0).toFixed(1)}" aria-label="${words}"></progress>
<div class="row"><span class="safe${safe ? ' ok' : ''}">${icon(safe ? 'shield' : 'info')}<span>${this.t(safe ? 'storage_safe' : 'storage_unsafe')}</span></span>${safe ? '' : `<button type="button" class="b quiet" data-do="protect">${this.t('storage_protect')}</button>`}</div></section>`;
  }
  protected override async act() {
    if (await navigator.storage.persist?.()) this.send('storage-protected');
    await this.refresh();
  }
}
define('pwa-storage-meter', StorageMeter);
