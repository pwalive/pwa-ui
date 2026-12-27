import type { InstallButton as Element } from '../elements/install-button.js';
import '../elements/install-button.js';
import type { InstallWay } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface InstallButtonProps {
    label?: string;
    quiet?: boolean;
    showInstalled?: boolean;
    way?: InstallWay;
    onInstallAccepted?: PartEvent;
    onInstallDismissed?: PartEvent;
}
export declare const InstallButton: ({ ref, ...props }: InstallButtonProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
