import { PwaElement } from '../element.js';
/**
 * Pull down at the top of the page to load it again. Works only in the installed app, where the reload button is missing.
 *   element.addEventListener('pwa-refresh', (event) => event.detail.until(loadNews()))
 * Without a listener that calls until(), the page reloads.
 *
 * Attributes: always (also in a browser tab), label.
 */
export declare class PullRefresh extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private start;
    private distance;
    private active;
    private working;
    private readonly down;
    private readonly move;
    private readonly up;
    protected connected(): void;
    protected disconnected(): void;
    private place;
    /** Starts it from code, for example from a button. */
    refresh(): Promise<void>;
    protected html(): string;
}
