import { PwaElement } from '../element.js';
/**
 * Shows how much the app keeps on this device, and lets people protect it from being cleared.
 * Attribute: heading. Method: refresh(). Event: pwa-storage-protected.
 */
export declare class StorageMeter extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private data;
    protected connected(): void;
    refresh(): Promise<void>;
    private size;
    protected html(): string;
    protected act(): Promise<void>;
}
