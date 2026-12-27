'use client';
import type { ShareButton as Element } from '../elements/share-button';
import '../elements/share-button';
import { wrap, type PartEvent } from './wrap';

export interface ShareButtonProps {
  url?: string;
  heading?: string;
  text?: string;
  label?: string;
  iconOnly?: boolean;
  quiet?: boolean;
  onShare?: PartEvent<'shared' | 'copied'>;
}
export const ShareButton = wrap<ShareButtonProps, Element>('pwa-share-button');
