import type { AwakeSwitch as Element } from '../elements/awake-switch.js';
import '../elements/awake-switch.js';
import { type PartEvent } from './wrap.js';
export interface AwakeSwitchProps {
    label?: string;
    onAwake?: PartEvent<boolean>;
}
export declare const AwakeSwitch: ({ ref, ...props }: AwakeSwitchProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
