'use client';

import { useSyncExternalStore } from 'react';

/** Una media query, aggiornata quando cambia (false durante il rendering sul server). */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

const noop = () => () => {};

/** true dopo l'idratazione (false sul server e nel primo render): per i pezzi che senza JS si mostrano diversi. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/** Una voce di localStorage come stato: si aggiorna anche dalle altre schede. null sul server o se manca. */
export function useStoredString(key: string): [string | null, (value: string) => void] {
  const value = useSyncExternalStore(
    (onChange) => {
      window.addEventListener('storage', onChange);
      window.addEventListener('ab-storage', onChange);
      return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener('ab-storage', onChange);
      };
    },
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const set = (v: string) => {
    try {
      localStorage.setItem(key, v);
    } catch {
      /* navigazione privata o memoria piena: vale solo per questa visita */
    }
    window.dispatchEvent(new Event('ab-storage'));
  };
  return [value, set];
}
