'use client';
import type { ThemeSwitch as Element } from '../elements/theme-switch';
import '../elements/theme-switch';
import type { Theme } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface ThemeSwitchProps {
  iconsOnly?: boolean;
  onTheme?: PartEvent<Theme>;
}
export const ThemeSwitch = wrap<ThemeSwitchProps, Element>('pwa-theme-switch');
