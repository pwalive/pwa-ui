'use client';
import type { SettingsScreen as Element } from '../elements/settings-screen';
import '../elements/settings-screen';
import type { Theme } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface SettingsScreenProps {
  only?: string;
  without?: string;
  version?: string;
  name?: string;
  icon?: string;
  publicKey?: string;
  save?: string;
  state?: 'all';
  onInstallAccepted?: PartEvent;
  onPushOn?: PartEvent<{ subscription: PushSubscription; topics: string[] }>;
  onPushOff?: PartEvent;
  onPushBlocked?: PartEvent;
  onPushError?: PartEvent<Error>;
  onAwake?: PartEvent<boolean>;
  onTheme?: PartEvent<Theme>;
  onShare?: PartEvent<'shared' | 'copied'>;
  onStorageProtected?: PartEvent;
  onUpdateAccepted?: PartEvent;
}
export const SettingsScreen = wrap<SettingsScreenProps, Element>('pwa-settings-screen');
