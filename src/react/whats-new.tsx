'use client';
import type { WhatsNew as Element } from '../elements/whats-new';
import '../elements/whats-new';
import { wrap, type PartEvent } from './wrap';

export interface WhatsNewProps {
  version?: string;
  src?: string;
  heading?: string;
  text?: string;
  button?: string;
  layout?: 'card' | 'window';
  manual?: boolean;
  inline?: boolean;
  state?: 'new';
  onNewsShown?: PartEvent;
  onNewsSeen?: PartEvent<string>;
  onClosed?: PartEvent;
}
export const WhatsNew = wrap<WhatsNewProps, Element>('pwa-whats-new');
