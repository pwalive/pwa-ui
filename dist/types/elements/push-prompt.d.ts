import { PwaElement } from '../element.js';
import type { InstallButton } from './install-button.js';
import './install-button.js';
/**
 * Asks in your own words first. The browser's question comes only after a yes, because a "Block" there is final.
 *
 * Attributes: public-key (VAPID), save (your address, gets { subscription, topics }), topics="orders:Order updates,news:News",
 * heading, text, button, snooze-days (30), float (a card at the edge of the screen), settings (stays visible, with "Turn Off"), state (preview).
 * Events: pwa-push-on (detail: subscription, topics), pwa-push-off, pwa-push-blocked, pwa-push-dismissed, pwa-push-error.
 */
export declare class PushPrompt extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private busy;
    private failed;
    private unwanted;
    protected connected(): void;
    private get status();
    protected html(): string;
    private get topicList();
    protected act(name: string): Promise<void>;
}
export type { InstallButton };
