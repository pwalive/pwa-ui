'use client';
import type { DraftKeeper as Element } from '../elements/draft-keeper';
import '../elements/draft-keeper';
import { wrap, type PartEvent } from './wrap';

export interface DraftKeeperProps {
  name?: string;
  keepDays?: number;
  quiet?: boolean;
  onDraftSaved?: PartEvent<{ time: Date }>;
  onDraftRestored?: PartEvent<{ time: Date }>;
  onDraftRemoved?: PartEvent;
}
/** The draft comes back after React has taken over the page, so that your state gets it too. */
export const DraftKeeper = wrap<DraftKeeperProps, Element>('pwa-draft-keeper', { 'data-wait': '' });
export { clearDrafts } from '../elements/draft-keeper';
