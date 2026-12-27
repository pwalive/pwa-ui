import { PwaElement } from '../element.js';
/**
 * The bottom menu of a phone app. Your own links go inside, so it works before any script runs:
 *   <pwa-tab-bar><a href="/"><svg …/>Home</a><a href="/orders" data-badge="3"><svg …/>Orders</a></pwa-tab-bar>
 *
 * Marks the current page, keeps clear of the iPhone home line, hides while the keyboard is open.
 * Attributes: label, only="app" (not in a browser tab), max-width (768: hidden on wider screens, 0: always there), inline.
 */
export declare class TabBar extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private readonly again;
    private readonly mark;
    private view;
    protected connected(): void;
    protected disconnected(): void;
    protected html(): string;
    protected drawn(): void;
}
