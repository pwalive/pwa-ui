import type { ThemeSwitch as Element } from '../elements/theme-switch.js';
import '../elements/theme-switch.js';
import type { Theme } from '../core.js';
import { type PartEvent } from './wrap.js';
export interface ThemeSwitchProps {
    iconsOnly?: boolean;
    onTheme?: PartEvent<Theme>;
}
export declare const ThemeSwitch: ({ ref, ...props }: ThemeSwitchProps & import("./wrap.js").PartProps & {
    ref?: import("react").Ref<Element> | undefined;
}) => import("react").DOMElement<import("react").DOMAttributes<Element>, Element>;
