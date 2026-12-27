import type { Sheet as Element } from '../elements/sheet.js';
import '../elements/sheet.js';
import { type PartEvent } from './wrap.js';
export interface SheetProps {
    heading?: string;
    open?: boolean;
    onOpened?: PartEvent;
    onClosed?: PartEvent;
}
export declare const Sheet: ({ ref, ...props }: SheetProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
