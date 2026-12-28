'use client';
import type { PhoneLink as Element } from '../elements/phone-link';
import '../elements/phone-link';
import { wrap, type PartEvent } from './wrap';

export interface PhoneLinkProps {
  url?: string;
  heading?: string;
  text?: string;
  label?: string;
  quiet?: boolean;
  inline?: boolean;
  manual?: boolean;
  always?: boolean;
  onPhoneShown?: PartEvent;
  onClosed?: PartEvent;
}
export const PhoneLink = wrap<PhoneLinkProps, Element>('pwa-phone-link');
