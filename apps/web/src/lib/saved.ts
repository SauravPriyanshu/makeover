'use client';

import { useSyncExternalStore } from 'react';

export const SAVED_LOOKS_KEY = 'aanya_saved_looks';
const SAVED_EVENT = 'saved-looks-updated';
const EMPTY_IDS: readonly string[] = [];

let cachedRaw: string | null = null;
let cachedIds: readonly string[] = EMPTY_IDS;

function readSavedIdsSnapshot(): readonly string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_LOOKS_KEY);
    if (raw === cachedRaw) return cachedIds;
    cachedRaw = raw;
    if (!raw) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedIds = EMPTY_IDS;
      return cachedIds;
    }
    cachedIds = parsed.filter((item): item is string => typeof item === 'string');
    return cachedIds;
  } catch {
    return EMPTY_IDS;
  }
}

function writeSavedIds(ids: readonly string[]): boolean {
  try {
    const unique = Array.from(new Set(ids));
    const serialized = JSON.stringify(unique);
    window.localStorage.setItem(SAVED_LOOKS_KEY, serialized);
    cachedRaw = serialized;
    cachedIds = unique;
    window.dispatchEvent(new Event(SAVED_EVENT));
    return true;
  } catch {
    return false;
  }
}

function subscribe(callback: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === SAVED_LOOKS_KEY) {
      cachedRaw = null;
      callback();
    }
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(SAVED_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(SAVED_EVENT, callback);
  };
}

/**
 * Hydration-safe subscription to saved look IDs stored in localStorage.
 * Only IDs are persisted (inside try/catch); server snapshot is always [].
 */
export function useSavedLookIds(): readonly string[] {
  return useSyncExternalStore(subscribe, readSavedIdsSnapshot, () => EMPTY_IDS);
}

export function toggleSavedLook(id: string): { saved: boolean; ok: boolean } {
  const current = readSavedIdsSnapshot();
  const exists = current.includes(id);
  const next = exists ? current.filter((item) => item !== id) : [...current, id];
  const ok = writeSavedIds(next);
  return { saved: !exists, ok };
}

export function removeSavedLook(id: string): boolean {
  const current = readSavedIdsSnapshot();
  return writeSavedIds(current.filter((item) => item !== id));
}

export function restoreSavedLook(id: string): boolean {
  const current = readSavedIdsSnapshot();
  if (current.includes(id)) return true;
  return writeSavedIds([...current, id]);
}

export function clearSavedLooks(): boolean {
  return writeSavedIds([]);
}
