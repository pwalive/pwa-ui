import { PwaElement } from '../element.js';
/**
 * Shows once after an update what is new. New visitors see nothing: for them everything is new.
 *   <pwa-whats-new version="1.4.0"><p>You can now …</p></pwa-whats-new>   or   <pwa-whats-new src="/news.json">
 *
 * The file has one release or a list, newest first: { "version": "1.4.0", "date": "2027-01-05", "items": [{ "icon": "moon", "title": "…", "text": "…" }] }.
 * People who missed some versions see up to three of them.
 *
 * Attributes: version, src, heading, text, button, layout="card | window", manual (only opens with show()), inline, state="new" (preview).
 * Events: pwa-news-shown, pwa-news-seen, pwa-closed. Method: show(), for a link in your settings.
 */
export declare class WhatsNew extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private releases;
    private open;
    private fresh;
    private told;
    private asked;
    protected connected(): void;
    attributeChangedCallback(): void;
    private get newest();
    private load;
    /** Opens the window. */
    show(): void;
    hide(): void;
    private see;
    protected html(): string;
    private card;
    private window;
    protected drawn(): void;
    protected act(name: string): void;
}
