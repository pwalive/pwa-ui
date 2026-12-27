'use client';
import type { Toaster as Element } from '../elements/toaster';
import '../elements/toaster';
import { wrap } from './wrap';

export interface ToasterProps {
  position?: 'top' | 'bottom';
}
export const Toaster = wrap<ToasterProps, Element>('pwa-toaster');
export { toast, type ToastOptions } from '../elements/toaster';
