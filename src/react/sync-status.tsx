'use client';
import type { SyncStatus as Element } from '../elements/sync-status';
import '../elements/sync-status';
import type { SyncState } from '../core';
import { wrap, type PartEvent } from './wrap';

export interface SyncStatusProps {
  state?: SyncState['state'];
  pending?: number;
  quiet?: boolean;
  onSyncRetry?: PartEvent;
}
export const SyncStatus = wrap<SyncStatusProps, Element>('pwa-sync-status');
