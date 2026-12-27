import { PwaElement } from '../element.js';
/**
 * A calm line while there is no connection, and a short "Back online" afterwards.
 *
 * Attributes: position="top | bottom", updated (time of the shown data, ISO text), check-url (a small address of yours,
 * asked before the bar says anything), inline, state="offline | online" (preview).
 * Events: pwa-offline, pwa-online.
 */
export declare class OfflineBar extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private timer;
    private wasOffline;
    private back;
    private stop;
    private busy;
    protected connected(): void;
    protected disconnected(): void;
    protected html(): string;
    private bar;
    protected act(): Promise<void>;
}
