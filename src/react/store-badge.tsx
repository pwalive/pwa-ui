'use client';
import type { StoreBadge as Element } from '../elements/store-badge';
import '../elements/store-badge';
import { wrap } from './wrap';

export interface StoreBadgeProps {
  href?: string;
  smallText?: string;
  label?: string;
}
export const StoreBadge = wrap<StoreBadgeProps, Element>('pwa-store-badge');
