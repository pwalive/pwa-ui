import type { AppBar as Element } from '../elements/app-bar.js';
import '../elements/app-bar.js';
import { type PartEvent } from './wrap.js';
export interface AppBarProps {
    heading?: string;
    back?: 'auto' | 'always' | 'never';
    home?: string;
    inline?: boolean;
    onBack?: PartEvent;
}
export declare const AppBar: ({ ref, ...props }: AppBarProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
