import type { PullRefresh as Element } from '../elements/pull-refresh.js';
import '../elements/pull-refresh.js';
import { type PartEvent } from './wrap.js';
export interface PullRefreshProps {
    always?: boolean;
    onRefresh?: PartEvent<{
        until: (job: Promise<unknown>) => void;
    }>;
}
export declare const PullRefresh: ({ ref, ...props }: PullRefreshProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
