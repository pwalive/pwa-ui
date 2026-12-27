'use client';
import type { UpdateToast as Element } from '../elements/update-toast';
import '../elements/update-toast';
import type { UpdateState } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface UpdateToastProps {
  heading?: string;
  text?: string;
  button?: string;
  notes?: string;
  notesLabel?: string;
  inline?: boolean;
  state?: UpdateState['state'];
  onUpdateShown?: PartEvent;
  onUpdateAccepted?: PartEvent;
  onUpdateLater?: PartEvent;
}
export const UpdateToast = wrap<UpdateToastProps, Element>('pwa-update-toast');
