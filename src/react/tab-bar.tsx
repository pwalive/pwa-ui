'use client';
import type { TabBar as Element } from '../elements/tab-bar';
import '../elements/tab-bar';
import { wrap } from './wrap';

export interface TabBarProps {
  label?: string;
  only?: 'app';
  maxWidth?: number;
  inline?: boolean;
  manual?: boolean;
}
export const TabBar = wrap<TabBarProps, Element>('pwa-tab-bar');
