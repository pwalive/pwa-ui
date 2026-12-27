import { PwaElement } from '../element.js';
/**
 * Opens the share window of the device. Where there is none, it copies the link and says so.
 *
 * Attributes: url (this page), heading (title of the share), text, label, icon-only, quiet.
 * Event: pwa-share (detail: 'shared' or 'copied').
 */
export declare class ShareButton extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private said;
    private timer;
    protected html(): string;
    protected act(): Promise<void>;
}
