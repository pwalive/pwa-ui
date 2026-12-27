import { PwaElement } from '../element.js';
import './install-prompt.js';
/**
 * A button for the menu or settings. It is not there when the app cannot be installed, so it never does nothing.
 *
 * Attributes: label, quiet (outline), show-installed (says "Installed" in the app), way (preview).
 * Events: pwa-install-accepted, pwa-install-dismissed.
 */
export declare class InstallButton extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    protected html(): string;
    protected act(): Promise<void>;
}
