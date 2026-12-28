import { type InstallWay } from '../core.js';
import { PwaElement } from '../element.js';
import './install-prompt.js';
/** Opens the browser's window or the drawn steps, in the language and look of `host`. Call it from a click. */
export declare function startInstall(host: {
    language: string;
    look: string;
    way?: InstallWay | null;
}): Promise<'accepted' | 'dismissed' | 'unavailable'>;
/**
 * A button for the menu or settings. It is not there when the app cannot be installed, so it never does nothing.
 *
 * In Chrome and Edge from 158 on computers it is there from the start, stays after a "no", and says "Open the App" once
 * the app was installed. This needs an `id` in your manifest.
 *
 * Attributes: label, quiet (outline), show-installed (says "Installed" in the app), way (preview).
 * Events: pwa-install-accepted, pwa-install-dismissed.
 */
export declare class InstallButton extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    protected connected(): void;
    protected html(): string;
    protected act(): Promise<void>;
}
