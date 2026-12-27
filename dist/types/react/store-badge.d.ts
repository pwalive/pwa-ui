import type { StoreBadge as Element } from '../elements/store-badge.js';
import '../elements/store-badge.js';
export interface StoreBadgeProps {
    href?: string;
    smallText?: string;
    label?: string;
}
export declare const StoreBadge: ({ ref, ...props }: StoreBadgeProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
