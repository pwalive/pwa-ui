import { PwaElement } from '../element.js';
/** Keeps the screen on: for recipes, tickets, timers and sheet music. Attribute: label. Event: pwa-awake (detail: true or false). */
export declare class AwakeSwitch extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    protected stores: never[];
    protected html(): string;
    protected act(): Promise<void>;
}
