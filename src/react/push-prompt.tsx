'use client';
import type { PushPrompt as Element } from '../elements/push-prompt';
import '../elements/push-prompt';
import type { PushStatus } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface PushPromptProps {
  publicKey?: string;
  save?: string;
  topics?: string;
  heading?: string;
  text?: string;
  button?: string;
  snoozeDays?: number;
  float?: boolean;
  settings?: boolean;
  state?: PushStatus;
  onPushOn?: PartEvent<{ subscription: PushSubscription;
  topics: string[] }>;
  onPushOff?: PartEvent;
  onPushBlocked?: PartEvent;
  onPushDismissed?: PartEvent;
  onPushError?: PartEvent<Error>;
}
export const PushPrompt = wrap<PushPromptProps, Element>('pwa-push-prompt');
