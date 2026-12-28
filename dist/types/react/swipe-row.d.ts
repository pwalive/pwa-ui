import type { SwipeRow as Element } from '../elements/swipe-row.js';
import '../elements/swipe-row.js';
import { type PartEvent } from './wrap.js';
export interface SwipeRowProps {
    full?: boolean;
    onRowOpened?: PartEvent<'start' | 'end'>;
}
export declare const SwipeRow: ({ ref, ...props }: SwipeRowProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
