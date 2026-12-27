'use client';
import type { AppBar as Element } from '../elements/app-bar';
import '../elements/app-bar';
import { wrap, type PartEvent } from './wrap';

export interface AppBarProps {
  heading?: string;
  back?: 'auto' | 'always' | 'never';
  home?: string;
  inline?: boolean;
  onBack?: PartEvent;
}
export const AppBar = wrap<AppBarProps, Element>('pwa-app-bar');
