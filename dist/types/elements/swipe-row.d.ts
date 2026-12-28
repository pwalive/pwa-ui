import { PwaElement } from '../element.js';
/**
 * A row of a list with buttons behind it, as in the mail app of a phone:
 *   <pwa-swipe-row>Anna: See you at 8<button slot="end" data-tone="bad">Delete</button></pwa-swipe-row>
 *
 * Buttons go into slot="end" (pull towards the start) or slot="start". data-tone: bad, good, accent, or nothing.
 * With a mouse there is a "…" button, and the keyboard and screen readers reach the buttons directly.
 *
 * Attributes: full (pulling all the way presses the outer button). Methods: show('start' | 'end'), hide(). Event: pwa-row-opened.
 */
export declare class SwipeRow extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private at;
    private from;
    private down;
    private moving;
    private shown;
    private quiet;
    protected connected(): void;
    protected disconnected(): void;
    protected html(): string;
    /** Shows the buttons of one side. */
    show(side?: 'start' | 'end'): void;
    hide(): void;
    private forget;
    private readonly outside;
    private get sign();
    private width;
    private go;
    private readonly begin;
    private readonly move;
    private readonly end;
    private readonly pressed;
    private readonly focused;
    private readonly left;
    protected act(): void;
}
