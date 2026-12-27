import type { OfflineBar as Element } from '../elements/offline-bar.js';
import '../elements/offline-bar.js';
import { type PartEvent } from './wrap.js';
export interface OfflineBarProps {
    position?: 'top' | 'bottom';
    updated?: string;
    checkUrl?: string;
    inline?: boolean;
    state?: 'offline' | 'online';
    onOffline?: PartEvent;
    onOnline?: PartEvent;
}
export declare const OfflineBar: ({ ref, ...props }: OfflineBarProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
