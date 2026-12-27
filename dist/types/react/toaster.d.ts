import type { Toaster as Element } from '../elements/toaster.js';
import '../elements/toaster.js';
export interface ToasterProps {
    position?: 'top' | 'bottom';
}
export declare const Toaster: ({ ref, ...props }: ToasterProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
export { toast, type ToastOptions } from '../elements/toaster.js';
