import { PwaElement } from '../element.js';
import './phone-link.js';
import './theme-switch.js';
/**
 * The settings of an installed app in one element. Each line is there only when it can do something on this device.
 *   <pwa-settings-screen version="1.4.0" public-key="…" save="/api/subscriptions"><a href="/privacy">Privacy</a></pwa-settings-screen>
 *
 * Lines: install, phone, notifications, theme, awake, storage, update, share. Your own links and buttons go inside and become lines too.
 * Attributes: only="theme,update" (just these), without="awake", version, name, icon, public-key and save (for notifications), state="all" (preview).
 * Events: pwa-install-accepted, pwa-push-on, pwa-push-off, pwa-push-blocked, pwa-push-error, pwa-awake, pwa-theme, pwa-share,
 * pwa-storage-protected, pwa-update-accepted (preventDefault() to save work first).
 */
export declare class SettingsScreen extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private data;
    private news;
    private said;
    private busy;
    private failed;
    private worker;
    private trying;
    protected connected(): void;
    private has;
    private line;
    private turn;
    private fact;
    protected html(): string;
    private push;
    protected act(name: string): Promise<void>;
    private turnPush;
}
