import type { ShareButton as Element } from '../elements/share-button.js';
import '../elements/share-button.js';
import { type PartEvent } from './wrap.js';
export interface ShareButtonProps {
    url?: string;
    heading?: string;
    text?: string;
    label?: string;
    iconOnly?: boolean;
    quiet?: boolean;
    onShare?: PartEvent<'shared' | 'copied'>;
}
export declare const ShareButton: ({ ref, ...props }: ShareButtonProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
