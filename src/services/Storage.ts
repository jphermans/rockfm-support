import type { StationCollection } from '../models/station.js';

const STORAGE_KEY = 'rockfm.draftCollection.v1';

export class QuotaError extends Error {
  constructor() {
    super('Browser local storage is full — export your collection as JSON before continuing.');
  }
}

export function saveDraft(collection: StationCollection): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collection));
  } catch (error) {
    // QuotaExceededError or private-mode storage denial.
    if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.name === 'SecurityError')) {
      throw new QuotaError();
    }
    throw error;
  }
}

export function loadDraft(): StationCollection | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StationCollection;
    if (parsed?.format !== 'rockfm-stations' || !Array.isArray(parsed.stations)) return null; // recover from invalid
    return parsed;
  } catch {
    return null; // corrupted draft: start fresh instead of crashing
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing sensible to do in private mode
  }
}

/** Persisted website preferences (theme, language) — separate namespace. */
export function getPreference(key: string): string | null {
  try {
    return localStorage.getItem(`rockfm.pref.${key}`);
  } catch {
    return null;
  }
}

export function setPreference(key: string, value: string): void {
  try {
    localStorage.setItem(`rockfm.pref.${key}`, value);
  } catch {
    // ignore: preferences are best-effort
  }
}
