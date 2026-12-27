import type { StorageMeter as Element } from '../elements/storage-meter.js';
import '../elements/storage-meter.js';
import { type PartEvent } from './wrap.js';
export interface StorageMeterProps {
    heading?: string;
    onStorageProtected?: PartEvent;
}
export declare const StorageMeter: ({ ref, ...props }: StorageMeterProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
