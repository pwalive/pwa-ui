import { PwaElement } from '../element.js';
export interface ToastOptions {
    kind?: 'info' | 'good' | 'bad';
    /** Milliseconds. 0 keeps it until somebody closes it. A toast with a button stays 8 seconds. */
    duration?: number;
    action?: {
        label: string;
        run: () => void;
    };
}
/** Shows a short message. Returns a function that removes it. */
export declare function toast(words: string, options?: ToastOptions): () => void;
/** Shows what toast() says. Added to the page by itself. Attribute: position="bottom | top". */
export declare class Toaster extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    private seen;
    protected html(): string;
    protected drawn(): void;
    protected act(name: string): void;
}
