'use client';
import type { InstallButton as Element } from '../elements/install-button';
import '../elements/install-button';
import type { InstallWay } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface InstallButtonProps {
  label?: string;
  quiet?: boolean;
  showInstalled?: boolean;
  way?: InstallWay;
  onInstallAccepted?: PartEvent;
  onInstallDismissed?: PartEvent;
}
export const InstallButton = wrap<InstallButtonProps, Element>('pwa-install-button');
