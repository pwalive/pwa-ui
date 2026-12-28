import type { WhatsNew as Element } from '../elements/whats-new.js';
import '../elements/whats-new.js';
import { type PartEvent } from './wrap.js';
export interface WhatsNewProps {
    version?: string;
    src?: string;
    heading?: string;
    text?: string;
    button?: string;
    layout?: 'card' | 'window';
    manual?: boolean;
    inline?: boolean;
    state?: 'new';
    onNewsShown?: PartEvent;
    onNewsSeen?: PartEvent<string>;
    onClosed?: PartEvent;
}
export declare const WhatsNew: ({ ref, ...props }: WhatsNewProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
