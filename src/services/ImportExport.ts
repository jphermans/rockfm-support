import { FORMAT_ID, SCHEMA_VERSION, LIMITS, type Station, type StationCollection } from '../models/station.js';

export type ImportOutcome =
  | { kind: 'collection'; collection: StationCollection; note?: string }
  | { kind: 'legacy-backup'; collection: StationCollection; note: string }
  | { kind: 'native-custom-array'; collection: StationCollection; note: string }
  | { kind: 'error'; message: string };

/** Sanitize a string into a safe download filename component. */
export function sanitizeFilename(name: string): string {
  const cleaned = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || 'collection';
}

export function collectionFilename(collection: StationCollection): string {
  return `rockfm-collection-${sanitizeFilename(collection.name)}.json`;
}

export function stationFilename(station: Station): string {
  return `rockfm-station-${sanitizeFilename(station.name)}.json`;
}

export function serialize(collection: StationCollection): string {
  return JSON.stringify(collection, null, 2) + '\n';
}

/** Browser download with application/json; standard fallback path. */
export function downloadJson(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5_000);
}

/** Web Share API for files where supported; returns false when unsupported. */
export async function shareJsonFile(filename: string, text: string): Promise<boolean> {
  const navigatorWithShare = navigator as Navigator & {
    canShare?: (data: { files?: File[] }) => boolean;
  };
  try {
    const file = new File([text], filename, { type: 'application/json' });
    if (navigatorWithShare.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: filename });
      return true;
    }
  } catch {
    return false; // user cancelled or share failed — caller falls back
  }
  return false;
}

const REQUIRED_STATION_KEYS: (keyof Station)[] = ['id', 'name', 'accentHex'];
const STREAM_KEYS: (keyof Station)[] = ['mp3URL', 'aacURL'];

function looksLikeStation(value: unknown): value is Station {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Station>;
  return REQUIRED_STATION_KEYS.every((key) => typeof candidate[key] === 'string') &&
    STREAM_KEYS.some((key) => typeof candidate[key] === 'string' && candidate[key] !== '');
}

/**
 * Import with legacy tolerance:
 * 1. rockfm-stations v1 collection (canonical),
 * 2. native custom-stations.json export (bare [Station] array),
 * 3. rockfm-backup-1 Scriptable backups (custom-stations.json entry extracted).
 * Never executes or trusts the payload beyond JSON parsing.
 */
export function importStationJson(text: string): ImportOutcome {
  if (text.length > LIMITS.maxImportBytes) {
    return { kind: 'error', message: `File too large (${text.length} bytes; limit ${LIMITS.maxImportBytes}).` };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { kind: 'error', message: `Invalid JSON: ${(error as Error).message}` };
  }

  if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
    const doc = parsed as Record<string, unknown>;
    if (doc['format'] === FORMAT_ID && doc['schemaVersion'] === SCHEMA_VERSION && Array.isArray(doc['stations'])) {
      const stations = doc['stations'].filter(looksLikeStation) as Station[];
      if (stations.length === 0) {
        return { kind: 'error', message: 'Collection contains no valid stations.' };
      }
      const collection: StationCollection = {
        format: FORMAT_ID,
        schemaVersion: SCHEMA_VERSION,
        name: typeof doc['name'] === 'string' && doc['name'] ? doc['name'] : 'Imported collection',
        description: typeof doc['description'] === 'string' ? doc['description'] : undefined,
        stations,
      };
      return { kind: 'collection', collection };
    }

    // Legacy Scriptable backup: rockfm-backup-1 { format, files: { "custom-stations.json": [...] } }
    if (doc['format'] === 'rockfm-backup-1') {
      const files = (doc['files'] ?? {}) as Record<string, unknown>;
      const raw = files['custom-stations.json'];
      if (raw === undefined) {
        return { kind: 'error', message: 'rockfm-backup-1 contains no custom-stations.json entry — nothing to import.' };
      }
      let stations: unknown = raw;
      if (typeof raw === 'string') {
        try {
          stations = JSON.parse(raw);
        } catch {
          return { kind: 'error', message: 'custom-stations.json entry is not valid JSON.' };
        }
      }
      const list = Array.isArray(stations) ? stations.filter(looksLikeStation) as Station[] : [];
      if (list.length === 0) {
        return { kind: 'error', message: 'The backup contains no custom stations to import.' };
      }
      return {
        kind: 'legacy-backup',
        note: 'Extracted custom stations from a rockfm-backup-1 application backup; all other backup data was ignored.',
        collection: { format: FORMAT_ID, schemaVersion: SCHEMA_VERSION, name: 'Custom stations from backup', stations: list },
      };
    }

    if (looksLikeStation(parsed)) {
      return {
        kind: 'collection',
        note: 'Imported a single station object; wrapped in a collection envelope.',
        collection: { format: FORMAT_ID, schemaVersion: SCHEMA_VERSION, name: `Station: ${parsed.name}`, stations: [parsed] },
      };
    }
  }

  // Native custom-stations.json export: bare [Station] array.
  if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(looksLikeStation)) {
    return {
      kind: 'native-custom-array',
      note: 'Imported a native custom-stations.json array; wrapped in a collection envelope.',
      collection: { format: FORMAT_ID, schemaVersion: SCHEMA_VERSION, name: 'Imported custom stations', stations: parsed as Station[] },
    };
  }

  return { kind: 'error', message: 'Unrecognized document — expected a rockfm-stations collection, a station array, or a rockfm-backup-1 backup.' };
}
