'use client';
import type { PullRefresh as Element } from '../elements/pull-refresh';
import '../elements/pull-refresh';
import { wrap, type PartEvent } from './wrap';

export interface PullRefreshProps {
  always?: boolean;
  onRefresh?: PartEvent<{ until: (job: Promise<unknown>) => void }>;
}
export const PullRefresh = wrap<PullRefreshProps, Element>('pwa-pull-refresh');
