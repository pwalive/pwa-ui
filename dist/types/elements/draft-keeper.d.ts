import { PwaElement } from '../element.js';
/** Removes every kept draft from this device. Call it when somebody signs out. */
export declare function clearDrafts(): void;
/**
 * Keeps what somebody writes in a form, on this device, until it is sent. After a reload, a crash or a closed tab it is back.
 *   <pwa-draft-keeper name="contact"><form>…</form></pwa-draft-keeper>
 *
 * Never kept: passwords, codes, card numbers, files, hidden fields, and everything inside data-no-draft.
 * A normal form forgets its draft when it is sent. When your code sends it, call clear() after it worked.
 *
 * Attributes: name (default: the address and the form), keep-days (7), quiet (no message).
 * Methods: clear(). Events: pwa-draft-saved, pwa-draft-restored, pwa-draft-removed.
 */
export declare class DraftKeeper extends PwaElement {
    static css: string;
    static observedAttributes: string[];
    private form;
    private first;
    private secrets;
    private place;
    private said;
    private time;
    private removed;
    private timer;
    private busy;
    private readonly watch;
    protected connected(): void;
    protected disconnected(): void;
    private readonly find;
    /** Brings the draft back. It runs by itself; the React version calls it when the page is ready. */
    restore(): void;
    private read;
    /** Every field that may be kept, with a name that is the same after a reload. */
    private fields;
    private put;
    private readonly changed;
    private readonly now;
    private readonly sent;
    private readonly emptied;
    /** Forgets the draft. The form stays as it is. */
    clear(): void;
    protected html(): string;
    private note;
    protected act(name: string): void;
}
