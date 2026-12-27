import type { SyncStatus as Element } from '../elements/sync-status.js';
import '../elements/sync-status.js';
import type { SyncState } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface SyncStatusProps {
    state?: SyncState['state'];
    pending?: number;
    quiet?: boolean;
    onSyncRetry?: PartEvent;
}
export declare const SyncStatus: ({ ref, ...props }: SyncStatusProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
