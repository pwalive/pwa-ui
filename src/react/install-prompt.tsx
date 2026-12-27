'use client';
import type { InstallPrompt as Element } from '../elements/install-prompt';
import '../elements/install-prompt';
import type { InstallWay } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface InstallPromptProps {
  layout?: 'card' | 'banner';
  name?: string;
  icon?: string;
  heading?: string;
  text?: string;
  button?: string;
  afterVisits?: number;
  delay?: number;
  snoozeDays?: number;
  manual?: boolean;
  inline?: boolean;
  way?: InstallWay;
  onInstallShown?: PartEvent;
  onInstallAccepted?: PartEvent;
  onInstallDismissed?: PartEvent;
  onClosed?: PartEvent;
}
export const InstallPrompt = wrap<InstallPromptProps, Element>('pwa-install-prompt');
