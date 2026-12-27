'use client';
import type { StorageMeter as Element } from '../elements/storage-meter';
import '../elements/storage-meter';
import { wrap, type PartEvent } from './wrap';

export interface StorageMeterProps {
  heading?: string;
  onStorageProtected?: PartEvent;
}
export const StorageMeter = wrap<StorageMeterProps, Element>('pwa-storage-meter');
