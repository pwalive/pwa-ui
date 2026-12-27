import type { PushPrompt as Element } from '../elements/push-prompt.js';
import '../elements/push-prompt.js';
import type { PushStatus } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface PushPromptProps {
    publicKey?: string;
    save?: string;
    topics?: string;
    heading?: string;
    text?: string;
    button?: string;
    snoozeDays?: number;
    float?: boolean;
    settings?: boolean;
    state?: PushStatus;
    onPushOn?: PartEvent<{
        subscription: PushSubscription;
        topics: string[];
    }>;
    onPushOff?: PartEvent;
    onPushBlocked?: PartEvent;
    onPushDismissed?: PartEvent;
    onPushError?: PartEvent<Error>;
}
export declare const PushPrompt: ({ ref, ...props }: PushPromptProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
