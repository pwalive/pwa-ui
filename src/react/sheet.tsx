'use client';
import type { Sheet as Element } from '../elements/sheet';
import '../elements/sheet';
import { wrap, type PartEvent } from './wrap';

export interface SheetProps {
  heading?: string;
  open?: boolean;
  onOpened?: PartEvent;
  onClosed?: PartEvent;
}
export const Sheet = wrap<SheetProps, Element>('pwa-sheet');
