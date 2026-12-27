import { PwaElement } from '../element.js';
/**
 * The bar at the top. In the installed app it brings the back button that the browser no longer shows,
 * keeps clear of the notch, and moves into the title bar on computers (display_override: window-controls-overlay).
 *
 * Attributes: heading, back="auto | always | never", home (where Back goes when there is no earlier page), inline.
 * Slots: "start" and "end" for your buttons. Event: pwa-back (preventDefault() to go somewhere else).
 */
export declare class AppBar extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private readonly scrolled;
    protected connected(): void;
    protected disconnected(): void;
    private get canGoBack();
    protected html(): string;
    protected act(): void;
}
