import { PwaElement } from '../element.js';
/**
 * System, Light or Dark. Sets data-theme, the class "dark" and color-scheme on <html>, and remembers it.
 * Attribute: icons-only. Event: pwa-theme (detail: 'system', 'light' or 'dark').
 */
export declare class ThemeSwitch extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    protected connected(): void;
    protected disconnected(): void;
    private readonly keys;
    protected html(): string;
    protected act(name: string): void;
}
