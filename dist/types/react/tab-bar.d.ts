import type { TabBar as Element } from '../elements/tab-bar.js';
import '../elements/tab-bar.js';
export interface TabBarProps {
    label?: string;
    only?: 'app';
    maxWidth?: number;
    inline?: boolean;
    manual?: boolean;
}
export declare const TabBar: ({ ref, ...props }: TabBarProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
