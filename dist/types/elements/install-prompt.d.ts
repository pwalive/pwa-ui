import { type InstallWay } from '../core.js';
import { PwaElement } from '../element.js';
/**
 * Offers the app: with the browser's own install window where there is one, with drawn steps where there is none.
 *
 * Attributes: layout="card | banner", name, icon, heading, text, button, after-visits, delay (seconds),
 * snooze-days (14), manual (only opens with show()), inline (stays in the page).
 * Events: pwa-install-shown, pwa-install-accepted, pwa-install-dismissed, pwa-installed.
 */
export declare class InstallPrompt extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private open;
    private ripe;
    private told;
    private timer;
    protected connected(): void;
    protected disconnected(): void;
    /** How this visitor installs. The attribute `way` shows another browser's steps, for previews. */
    get method(): InstallWay;
    /** Opens the window with the steps or the install button. */
    show(): void;
    /** Closes everything. */
    hide(): void;
    protected html(): string;
    protected drawn(): void;
    private get app();
    private picture;
    private actionLabel;
    private offer;
    private window;
    protected act(name: string, button: HTMLElement): Promise<void>;
    private later;
}
