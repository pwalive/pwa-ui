'use client';
import type { SwipeRow as Element } from '../elements/swipe-row';
import '../elements/swipe-row';
import { wrap, type PartEvent } from './wrap';

export interface SwipeRowProps {
  full?: boolean;
  onRowOpened?: PartEvent<'start' | 'end'>;
}
export const SwipeRow = wrap<SwipeRowProps, Element>('pwa-swipe-row');
