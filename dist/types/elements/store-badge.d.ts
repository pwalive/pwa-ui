import { PwaElement } from '../element.js';
/**
 * A badge for apps with a page on the PWA Store at pwa.live, next to your App Store and Google Play badges.
 * List an app for free: https://www.pwa.live/directory/submit/
 *
 * Attributes: href (your app's page), small-text, label.
 */
export declare class StoreBadge extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected html(): string;
}
