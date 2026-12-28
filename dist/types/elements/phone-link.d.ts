import { PwaElement } from '../element.js';
/**
 * For people on a computer: a button that shows this page as a QR code, so that they go on, and install, on their phone.
 * It is not there on phones and tablets. The code is made here, no other service sees the address.
 *
 * Attributes: url (this page), heading, text, label, quiet, inline (the code stays in the page), manual (only opens with show()),
 * always (also on phones). Events: pwa-phone-shown, pwa-closed.
 */
export declare class PhoneLink extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private open;
    private readonly again;
    protected connected(): void;
    protected disconnected(): void;
    /** Opens the window with the code. */
    show(): void;
    hide(): void;
    private get address();
    private picture;
    private get short();
    protected html(): string;
    protected drawn(): void;
    protected act(name: string, button: HTMLElement): Promise<void>;
}
