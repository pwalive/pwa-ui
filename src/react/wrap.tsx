'use client';
import { createElement, useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode, type Ref } from 'react';
import type { Store } from '../core';

export interface PartProps {
  children?: ReactNode;
  className?: string;
  id?: string;
  lang?: string;
  slot?: string;
  style?: CSSProperties;
  theme?: 'light' | 'dark';
}
export type PartEvent<Detail = null> = (event: CustomEvent<Detail>) => void;
const dashed = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/**
 * Makes a React component from a part. `onInstallShown` listens to `pwa-install-shown`. Works in React 18 and 19.
 * A part with `restore()` is told when React has taken over the page.
 */
export function wrap<Props extends object, Element extends HTMLElement = HTMLElement>(tag: string, always: Record<string, string> = {}) {
  return function Part({ ref, ...props }: Props & PartProps & { ref?: Ref<Element> }) {
    const own = useRef<Element | null>(null);
    const latest = useRef<Record<string, unknown>>({});
    latest.current = props as Record<string, unknown>;
    const attributes: Record<string, unknown> = { ...always, suppressHydrationWarning: true };
    for (const [name, value] of Object.entries(props)) {
      if (name === 'children' || name === 'style' || name === 'id' || name === 'lang' || name === 'slot') attributes[name] = value;
      else if (name === 'className') attributes.class = value;
      else if (/^on[A-Z]/.test(name) || value === false || value === undefined || value === null) continue;
      else attributes[dashed(name)] = value === true ? '' : String(value);
    }
    const events = Object.keys(props).filter((name) => /^on[A-Z]/.test(name)).sort().join();
    useEffect(() => {
      const element = own.current;
      if (!element || !events) return;
      const stops = events.split(',').map((name) => {
        const type = `pwa-${dashed(name[2]!.toLowerCase() + name.slice(3))}`;
        const run = (event: Event) => { if (event.target === element) (latest.current[name] as ((event: Event) => void) | undefined)?.(event); };
        element.addEventListener(type, run);
        return () => element.removeEventListener(type, run);
      });
      return () => stops.forEach((stop) => stop());
    }, [events]);
    useEffect(() => { (own.current as { restore?: () => void } | null)?.restore?.(); }, []);
    return createElement(tag, { ...attributes, ref: (element: Element | null) => {
      own.current = element;
      if (typeof ref === 'function') ref(element); else if (ref) (ref as { current: Element | null }).current = element;
    } });
  };
}

/** Reads a store and draws again when it changes. On the server it gives the first value. */
export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}
