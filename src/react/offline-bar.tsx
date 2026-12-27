'use client';
import type { OfflineBar as Element } from '../elements/offline-bar';
import '../elements/offline-bar';
import { wrap, type PartEvent } from './wrap';

export interface OfflineBarProps {
  position?: 'top' | 'bottom';
  updated?: string;
  checkUrl?: string;
  inline?: boolean;
  state?: 'offline' | 'online';
  onOffline?: PartEvent;
  onOnline?: PartEvent;
}
export const OfflineBar = wrap<OfflineBarProps, Element>('pwa-offline-bar');
