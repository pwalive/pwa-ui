'use client';
/* Only the facts, for your own design. */
import { applyUpdate, awakeStore, install, installStore, keepAwake, networkStore, pushStore, refreshPush, setSync, setTheme, syncStore, themeStore, turnOffPush, turnOnPush, updateStore, watchUpdates } from '../core';
import { readManifest } from '../manifest';
import { useEffect } from 'react';
import { useStore } from './wrap';

export const useInstall = () => { useEffect(() => { void readManifest(); }, []); return { ...useStore(installStore), install }; };
export const useOnline = () => useStore(networkStore).online;
export const useUpdate = () => { useEffect(() => { void watchUpdates(); }, []); return { ...useStore(updateStore), apply: applyUpdate }; };
export const usePush = () => { useEffect(() => { void refreshPush(); }, []); return { ...useStore(pushStore), turnOn: turnOnPush, turnOff: turnOffPush }; };
export const useAwake = () => ({ ...useStore(awakeStore), keepAwake });
export const useTheme = () => ({ ...useStore(themeStore), setTheme });
export const useSync = () => ({ ...useStore(syncStore), setSync });
