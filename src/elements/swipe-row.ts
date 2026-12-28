'use client';
import { define, icon, PwaElement } from '../element';

let current: SwipeRow | null = null;                                              // one open row in the page is enough

/**
 * A row of a list with buttons behind it, as in the mail app of a phone:
 *   <pwa-swipe-row>Anna: See you at 8<button slot="end" data-tone="bad">Delete</button></pwa-swipe-row>
 *
 * Buttons go into slot="end" (pull towards the start) or slot="start". data-tone: bad, good, accent, or nothing.
 * With a mouse there is a "…" button, and the keyboard and screen readers reach the buttons directly.
 *
 * Attributes: full (pulling all the way presses the outer button). Methods: show('start' | 'end'), hide(). Event: pwa-row-opened.
 */
export class SwipeRow extends PwaElement {
  static override css = `:host{display:block;position:relative;isolation:isolate;overflow:hidden;touch-action:pan-y;background:var(--_bg)}
.side{position:absolute;inset-block:0;display:flex;opacity:0}.side.start{inset-inline-start:0}.side.end{inset-inline-end:0}.side.on{opacity:1}
.front{position:relative;z-index:1;display:flex;align-items:center;min-height:52px;background:var(--_bg);color:var(--_text);transition:transform .24s cubic-bezier(.2,.9,.3,1)}.front.drag{transition:none}
.in{flex:1;min-width:0}.more{display:none;margin-inline-end:6px}@media (hover:hover) and (pointer:fine){.more{display:grid}}.more .i{transform:rotate(90deg)}
::slotted([slot]){flex:none;box-sizing:border-box;min-width:82px;height:100%;margin:0!important;padding:6px 14px!important;border:0!important;border-radius:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:#475569!important;color:#fff!important;font-family:var(--_font);font-size:14px;font-weight:600;line-height:1.2;text-decoration:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent}
::slotted([data-tone="bad"]){background:#b91c1c!important}::slotted([data-tone="good"]){background:#15803d!important}::slotted([data-tone="accent"]){background:var(--_accent)!important;color:var(--_on-accent)!important}
::slotted([slot]:focus-visible){outline:3px solid #fff!important;outline-offset:-5px!important}`;
  static observedAttributes = ['full', 'theme'];
  private at = 0;                                                                 // how far the front is moved: positive shows the start
  private from = 0;
  private down: { x: number; y: number; id: number; time: number } | null = null;
  private moving = false;
  private shown: '' | 'start' | 'end' = '';
  private quiet = 0;                                                              // the click that ends a pull is no click

  protected override connected() {
    this.addEventListener('pointerdown', this.begin);
    this.addEventListener('pointermove', this.move);
    this.addEventListener('pointerup', this.end);
    this.addEventListener('pointercancel', this.end);
    this.addEventListener('click', this.pressed, true);
    this.addEventListener('focusin', this.focused);
    this.addEventListener('focusout', this.left);
  }
  protected override disconnected() { if (current === this) this.forget(); }

  protected html() {
    // First what the row says, then its buttons: that is the order for the keyboard and for screen readers.
    return `<div class="front"><div class="in"><slot></slot></div><button type="button" class="x more" tabindex="-1" data-do="more" aria-label="${this.t('actions')}">${icon('more')}</button></div><div class="side start"><slot name="start"></slot></div><div class="side end"><slot name="end"></slot></div>`;
  }

  /** Shows the buttons of one side. */
  show(side: 'start' | 'end' = 'end') {
    const width = this.width(side);
    if (!width) return;
    if (current !== this) { current?.hide(); current = this; document.addEventListener('pointerdown', this.outside, true); }
    this.go(side === 'start' ? width : -width);
    if (this.shown === side) return;
    this.shown = side;
    this.send('row-opened', side);
  }
  hide() { this.go(0); this.shown = ''; if (current === this) this.forget(); }
  private forget() { current = null; document.removeEventListener('pointerdown', this.outside, true); }
  private readonly outside = (event: Event) => { if (!event.composedPath().includes(this)) this.hide(); };

  private get sign() { return getComputedStyle(this).direction === 'rtl' ? -1 : 1; }
  private width(side: 'start' | 'end') { return this.root.querySelector<HTMLElement>(`.side.${side}`)?.offsetWidth ?? 0; }
  private go(to: number) {
    this.at = to;
    const front = this.root.querySelector<HTMLElement>('.front');
    if (!front) return;
    front.style.transform = to ? `translateX(${to * this.sign}px)` : '';
    for (const side of ['start', 'end']) {
      const box = this.root.querySelector(`.side.${side}`)!;
      if (side === 'start' ? to > 0 : to < 0) box.classList.add('on');
      else if (to) box.classList.remove('on');                                    // else it fades with the row that closes over it
    }
  }

  private readonly begin = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    this.down = { x: event.clientX, y: event.clientY, id: event.pointerId, time: event.timeStamp };
    this.from = this.at;
    this.moving = false;
  };
  private readonly move = (event: PointerEvent) => {
    if (!this.down || event.pointerId !== this.down.id) return;
    const x = (event.clientX - this.down.x) * this.sign;
    if (!this.moving) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(event.clientY - this.down.y)) return;
      this.moving = true;
      this.setPointerCapture(event.pointerId);
      this.root.querySelector('.front')!.classList.add('drag');
      if (current !== this) current?.hide();
    }
    const to = this.from + x;
    const width = this.width(to > 0 ? 'start' : 'end');
    const extra = Math.max(0, Math.abs(to) - width);
    this.go(Math.sign(to) * (Math.min(Math.abs(to), width) + (width && this.hasAttribute('full') ? extra : extra * .2)));
  };
  private readonly end = (event: PointerEvent) => {
    const { down } = this;
    this.down = null;
    if (!down || !this.moving) return;
    this.root.querySelector('.front')!.classList.remove('drag');
    this.quiet = Date.now();
    const side = this.at > 0 ? 'start' : 'end';
    const width = this.width(side);
    const speed = (event.clientX - down.x) * this.sign / Math.max(1, event.timeStamp - down.time);
    const far = Math.abs(this.at);
    if (event.type === 'pointerup' && this.hasAttribute('full') && width && far > Math.max(width + 40, this.offsetWidth * .6)) {
      const buttons = this.querySelectorAll<HTMLElement>(`:scope > [slot="${side}"]`);
      this.quiet = 0;
      this.hide();
      buttons[side === 'start' ? 0 : buttons.length - 1]?.click();
    } else if (width && (far > width / 2 || Math.abs(speed) > .5) && (Math.abs(speed) < .2 || Math.sign(speed) === Math.sign(this.at))) this.show(side);
    else this.hide();
    this.moving = false;
  };
  private readonly pressed = (event: Event) => {
    const button = (event.target as Element).closest?.('[slot]');
    if (Date.now() - this.quiet < 60) { event.preventDefault(); event.stopPropagation(); return; }
    if (button?.parentElement === this) { setTimeout(() => this.hide()); return; }                          // the button did its work
    if (this.at && !event.composedPath().some((item) => (item as HTMLElement).dataset?.do === 'more')) { event.preventDefault(); event.stopPropagation(); this.hide(); }
  };
  private readonly focused = (event: FocusEvent) => {
    const item = event.target as HTMLElement;
    if (item === this || !item.matches(':focus-visible')) return;                  // the "…" button, or a finger
    if (item.slot && item.parentElement === this) this.show(item.slot as 'start' | 'end');
    else if (this.at) this.hide();
  };
  private readonly left = (event: FocusEvent) => { if (this.at && !this.contains(event.relatedTarget as Node | null)) this.hide(); };
  protected override act() {
    if (this.at) { this.hide(); return; }
    this.show(this.width('end') ? 'end' : 'start');
  }
}
define('pwa-swipe-row', SwipeRow);
