import { PwaElement } from '../element.js';
/**
 * Tells people whether their work has reached the server. You report it: setSync({ state: 'waiting', pending: 3 }).
 *
 * Attributes: state="saved | saving | waiting | failed" and pending, instead of setSync(). quiet (nothing to see while all is saved).
 * Event: pwa-sync-retry.
 */
export declare class SyncStatus extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    protected html(): string;
    protected act(): void;
}
