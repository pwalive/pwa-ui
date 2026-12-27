'use client';
import type { AwakeSwitch as Element } from '../elements/awake-switch';
import '../elements/awake-switch';
import { wrap, type PartEvent } from './wrap';

export interface AwakeSwitchProps {
  label?: string;
  onAwake?: PartEvent<boolean>;
}
export const AwakeSwitch = wrap<AwakeSwitchProps, Element>('pwa-awake-switch');
