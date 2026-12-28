import { type Store } from './core.js';
import { type TextKey } from './texts.js';
export declare const esc: (value: unknown) => string;
export declare const isIcon: (name: string) => boolean;
export declare const icon: (name: string) => string;
/** A number of bytes in words: "12 MB". */
export declare function fileSize(bytes: number, language: string): string;
/**
 * Floating messages ask for the place at the edge of the screen. Only the most important one gets it,
 * so a visitor never has an install offer and an update message on top of each other.
 */
export declare function takeStage(item: PwaElement, importance: number): boolean;
declare const Host: typeof HTMLElement;
export declare abstract class PwaElement extends Host {
    static css: string;
    /** Stores that make this part draw again. */
    protected stores: Store<never>[];
    protected root: ShadowRoot;
    private stops;
    private planned;
    private last;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(): void;
    protected connected(): void;
    protected disconnected(): void;
    /** After the inside changed. */
    protected drawn(): void;
    /** A button with `data-do="name"` was pressed. */
    protected act(_name: string, _button: HTMLElement, _event: MouseEvent): void;
    protected abstract html(): string;
    /** Draws once, soon, however many things changed. */
    update(): void;
    private draw;
    protected get look(): "light" | "dark";
    protected get language(): string;
    protected t(key: TextKey, values?: Record<string, string | number>): string;
    /** The same without escaping, for textContent. */
    protected plain(key: TextKey, values?: Record<string, string | number>): string;
    /** An attribute of the part, or the built-in text. */
    protected word(attribute: string, key: TextKey, values?: Record<string, string | number>): string;
    protected number(attribute: string, fallback: number): number;
    /** Sends `pwa-…`. Returns false when somebody called preventDefault(). */
    protected send(name: string, detail?: unknown): boolean;
}
export declare function define(tag: string, part: CustomElementConstructor): void;
export {};
