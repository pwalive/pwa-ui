import type { UpdateToast as Element } from '../elements/update-toast.js';
import '../elements/update-toast.js';
import type { UpdateState } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface UpdateToastProps {
    heading?: string;
    text?: string;
    button?: string;
    notes?: string;
    notesLabel?: string;
    inline?: boolean;
    state?: UpdateState['state'];
    onUpdateShown?: PartEvent;
    onUpdateAccepted?: PartEvent;
    onUpdateLater?: PartEvent;
}
export declare const UpdateToast: ({ ref, ...props }: UpdateToastProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
