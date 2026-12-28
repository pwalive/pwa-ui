import { type CSSProperties, type ReactNode, type Ref } from 'react';
import type { Store } from '../core.js';
export interface PartProps {
    children?: ReactNode;
    className?: string;
    id?: string;
    lang?: string;
    slot?: string;
    style?: CSSProperties;
    theme?: 'light' | 'dark';
}
export type PartEvent<Detail = null> = (event: CustomEvent<Detail>) => void;
/**
 * Makes a React component from a part. `onInstallShown` listens to `pwa-install-shown`. Works in React 18 and 19.
 * A part with `restore()` is told when React has taken over the page.
 */
export declare function wrap<Props extends object, Element extends HTMLElement = HTMLElement>(tag: string, always?: Record<string, string>): ({ ref, ...props }: Props & PartProps & {
    ref?: Ref<Element>;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
/** Reads a store and draws again when it changes. On the server it gives the first value. */
export declare function useStore<T>(store: Store<T>): T;
