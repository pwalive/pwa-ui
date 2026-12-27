import { PwaElement } from '../element.js';
/**
 * A window for your own content. Comes from the bottom on phones, can be pulled down, sits in the middle on wide screens.
 *   <pwa-sheet id="filter" heading="Filter">…</pwa-sheet>   document.querySelector('#filter').show()
 *
 * Attributes: heading, open. Any element inside with data-close closes it. Events: pwa-opened, pwa-closed.
 */
export declare class Sheet extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private readonly inside;
    protected connected(): void;
    protected disconnected(): void;
    show(): void;
    hide(): void;
    protected html(): string;
    protected drawn(): void;
    protected act(): void;
}
