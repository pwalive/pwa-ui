'use client';
import { isInstalledApp } from '../core';
import { define, icon, PwaElement } from '../element';

/**
 * Pull down at the top of the page to load it again. Works only in the installed app, where the reload button is missing.
 *   element.addEventListener('pwa-refresh', (event) => event.detail.until(loadNews()))
 * Without a listener that calls until(), the page reloads.
 *
 * Attributes: always (also in a browser tab), label.
 */
export class PullRefresh extends PwaElement {
  static override css = `:host{display:block}
.pull{position:fixed;z-index:calc(var(--pwa-layer,1000) + 1);top:env(safe-area-inset-top);inset-inline-start:50%;width:46px;height:46px;margin-inline-start:-23px;margin-top:-56px;display:grid;place-items:center;border-radius:50%;background:var(--_bg);color:var(--_link);border:1px solid var(--_line);box-shadow:var(--_shadow);pointer-events:none}
.pull.back{transition:transform .25s}`;
  static observedAttributes = ['theme'];
  private start = 0;
  private distance = 0;
  private active = false;
  private working = false;

  private readonly down = (event: TouchEvent) => {
    if (this.working || scrollY > 0 || event.touches.length !== 1 || document.querySelector('dialog:modal')) return;
    for (let item = event.target as Element | null; item; item = item.parentElement) if (item.scrollTop > 0) return;       // inside a list that is scrolled
    this.start = event.touches[0]!.clientY;
    this.active = true;
  };
  private readonly move = (event: TouchEvent) => {
    if (!this.active) return;
    this.distance = Math.max(0, event.touches[0]!.clientY - this.start);
    if (this.distance === 0 || scrollY > 0) { this.active = false; this.place(0); return; }
    if (event.cancelable) event.preventDefault();                                  // no second effect from the browser
    this.place(Math.min(120, this.distance * .5));
  };
  private readonly up = () => {
    if (!this.active) return;
    this.active = false;
    if (this.distance * .5 >= 80) void this.refresh(); else this.place(0, true);
    this.distance = 0;
  };

  protected override connected() {
    if (!this.hasAttribute('always') && !isInstalledApp()) return;
    document.documentElement.style.overscrollBehaviorY = 'contain';
    addEventListener('touchstart', this.down, { passive: true });
    addEventListener('touchmove', this.move, { passive: false });
    addEventListener('touchend', this.up);
    addEventListener('touchcancel', this.up);
  }
  protected override disconnected() {
    removeEventListener('touchstart', this.down); removeEventListener('touchmove', this.move);
    removeEventListener('touchend', this.up); removeEventListener('touchcancel', this.up);
    document.documentElement.style.overscrollBehaviorY = '';
  }
  private place(y: number, slowly = false) {
    const circle = this.root.querySelector<HTMLElement>('.pull')!;
    circle.classList.toggle('back', slowly);
    circle.style.transform = y ? `translateY(${y}px)` : '';
    if (!this.working) circle.querySelector<SVGElement>('.i')!.style.transform = `rotate(${y * 3}deg)`;
  }
  /** Starts it from code, for example from a button. */
  async refresh() {
    if (this.working) return;
    const jobs: Promise<unknown>[] = [];
    this.working = true;
    this.place(80, true);
    this.root.querySelector('.i')!.classList.add('spin');
    this.root.querySelector('.sr')!.textContent = this.plain('refresh_working');
    this.send('refresh', { until: (job: Promise<unknown>) => jobs.push(job) });
    if (!jobs.length) { location.reload(); return; }
    await Promise.allSettled([...jobs, new Promise((done) => { setTimeout(done, 500); })]);
    this.working = false;
    this.root.querySelector('.i')!.classList.remove('spin');
    this.root.querySelector('.sr')!.textContent = this.plain('refresh_done');
    this.place(0, true);
  }
  protected html() { return `<div class="pull" aria-hidden="true">${icon('refresh')}</div><span class="sr" role="status"></span>`; }
}
define('pwa-pull-refresh', PullRefresh);
