/* A window that comes from the bottom on a phone and sits in the middle on a wide screen. */
import { icon } from './element';

export const dialogCss = `
dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;color:inherit;overflow:hidden}
dialog[open]{display:flex;align-items:flex-end;justify-content:center}
dialog::backdrop{background:rgb(8 13 28/.55);animation:fade .2s}
.panel{position:relative;width:100%;max-width:520px;max-height:min(88dvh,760px);display:flex;flex-direction:column;background:var(--_bg);border-radius:calc(var(--_radius)*1.5) calc(var(--_radius)*1.5) 0 0;box-shadow:var(--_shadow);animation:rise .32s cubic-bezier(.2,.9,.3,1);touch-action:pan-y;outline:none}
.body{overflow:auto;overscroll-behavior:contain;padding:8px 22px calc(22px + env(safe-area-inset-bottom))}
.grip{flex:none;height:26px;display:grid;place-items:center;touch-action:none;cursor:grab}.grip::before{content:"";width:40px;height:5px;border-radius:9px;background:var(--_line)}
.panel>.x{position:absolute;inset-block-start:10px;inset-inline-end:10px;z-index:1}
dialog.bye .panel{transform:translateY(100%);transition:transform .2s ease-in}dialog.bye::backdrop{opacity:0;transition:opacity .2s}
@keyframes rise{from{transform:translateY(100%)}}
@media (min-width:640px){dialog[open]{align-items:center}.panel{max-width:460px;border-radius:calc(var(--_radius)*1.4);animation-name:up}.grip{height:14px;visibility:hidden}.body{padding:8px 28px 28px}dialog.bye .panel{transform:translateY(12px);opacity:0;transition:.15s}}
`;

export const dialogHtml = (inside: string, labels: { close: string; name: string }) =>
  `<dialog aria-label="${labels.name}"><div class="panel" tabindex="-1" autofocus><div class="grip"></div><button type="button" class="x" data-do="close" aria-label="${labels.close}">${icon('close')}</button><div class="body">${inside}</div></div></dialog>`;

/** Opens the dialog inside `root`. `closed` runs once, however it closes: button, Escape, a click outside or a drag down. */
export function openDialog(root: ShadowRoot, closed: () => void) {
  const dialog = root.querySelector('dialog');
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.addEventListener('close', closed, { once: true });
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(root); });
  dialog.addEventListener('pointerdown', (event) => { if (event.target === dialog) closeDialog(root); });
  const panel = dialog.querySelector<HTMLElement>('.panel')!;
  const grip = dialog.querySelector<HTMLElement>('.grip')!;
  grip.addEventListener('pointerdown', (down) => {
    grip.setPointerCapture(down.pointerId);
    const move = (event: PointerEvent) => { panel.style.transform = `translateY(${Math.max(0, event.clientY - down.clientY)}px)`; };
    grip.addEventListener('pointermove', move);
    const end = (event: PointerEvent) => {
      grip.removeEventListener('pointermove', move);
      panel.style.transform = '';
      if (event.type === 'pointerup' && event.clientY - down.clientY > 90) closeDialog(root);
    };
    grip.addEventListener('pointerup', end, { once: true });
    grip.addEventListener('pointercancel', end, { once: true });
  });
}

export function closeDialog(root: ShadowRoot) {
  const dialog = root.querySelector('dialog');
  if (!dialog?.open || dialog.classList.contains('bye')) return;
  dialog.classList.add('bye');
  setTimeout(() => dialog.close(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
}
