import type { DraftKeeper as Element } from '../elements/draft-keeper.js';
import '../elements/draft-keeper.js';
import { type PartEvent } from './wrap.js';
export interface DraftKeeperProps {
    name?: string;
    keepDays?: number;
    quiet?: boolean;
    onDraftSaved?: PartEvent<{
        time: Date;
    }>;
    onDraftRestored?: PartEvent<{
        time: Date;
    }>;
    onDraftRemoved?: PartEvent;
}
/** The draft comes back after React has taken over the page, so that your state gets it too. */
export declare const DraftKeeper: ({ ref, ...props }: DraftKeeperProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
export { clearDrafts } from '../elements/draft-keeper.js';
