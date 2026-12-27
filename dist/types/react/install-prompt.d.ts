import type { InstallPrompt as Element } from '../elements/install-prompt.js';
import '../elements/install-prompt.js';
import type { InstallWay } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface InstallPromptProps {
    layout?: 'card' | 'banner';
    name?: string;
    icon?: string;
    heading?: string;
    text?: string;
    button?: string;
    afterVisits?: number;
    delay?: number;
    snoozeDays?: number;
    manual?: boolean;
    inline?: boolean;
    way?: InstallWay;
    onInstallShown?: PartEvent;
    onInstallAccepted?: PartEvent;
    onInstallDismissed?: PartEvent;
    onClosed?: PartEvent;
}
export declare const InstallPrompt: ({ ref, ...props }: InstallPromptProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
