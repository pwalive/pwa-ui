import { PwaElement } from '../element.js';
/**
 * Tells people that a new version waits, and restarts the app when they say yes. Never reloads by itself.
 *
 * Attributes: heading, text, button, notes (a link to what is new), notes-label, inline, state (preview).
 * Events: pwa-update-shown, pwa-update-accepted (preventDefault() to save work first, then call applyUpdate()), pwa-update-later.
 */
export declare class UpdateToast extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private later;
    private told;
    protected connected(): void;
    protected html(): string;
    protected drawn(): void;
    protected act(name: string): void;
}
