import type { SettingsScreen as Element } from '../elements/settings-screen.js';
import '../elements/settings-screen.js';
import type { Theme } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface SettingsScreenProps {
    only?: string;
    without?: string;
    version?: string;
    name?: string;
    icon?: string;
    publicKey?: string;
    save?: string;
    state?: 'all';
    onInstallAccepted?: PartEvent;
    onPushOn?: PartEvent<{
        subscription: PushSubscription;
        topics: string[];
    }>;
    onPushOff?: PartEvent;
    onPushBlocked?: PartEvent;
    onPushError?: PartEvent<Error>;
    onAwake?: PartEvent<boolean>;
    onTheme?: PartEvent<Theme>;
    onShare?: PartEvent<'shared' | 'copied'>;
    onStorageProtected?: PartEvent;
    onUpdateAccepted?: PartEvent;
}
export declare const SettingsScreen: ({ ref, ...props }: SettingsScreenProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
