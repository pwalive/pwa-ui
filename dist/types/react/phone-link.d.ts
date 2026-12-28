import type { PhoneLink as Element } from '../elements/phone-link.js';
import '../elements/phone-link.js';
import { type PartEvent } from './wrap.js';
export interface PhoneLinkProps {
    url?: string;
    heading?: string;
    text?: string;
    label?: string;
    quiet?: boolean;
    inline?: boolean;
    manual?: boolean;
    always?: boolean;
    onPhoneShown?: PartEvent;
    onClosed?: PartEvent;
}
export declare const PhoneLink: ({ ref, ...props }: PhoneLinkProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
