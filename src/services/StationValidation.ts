import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import schema from '../../public/schemas/rockfm-stations-v1.schema.json' with { type: 'json' };
import {
  FORMAT_ID,
  SCHEMA_VERSION,
  LIMITS,
  type Station,
  type StationCollection,
} from '../models/station.js';

export type ValidationIssue = {
  /** 'error' blocks export; 'warning' is informational. */
  severity: 'error' | 'warning';
  message: string;
  /** Optional JSON path, e.g. "stations[2].mp3URL". */
  path?: string;
};

export type ValidationResult = {
  valid: boolean;
  issues: ValidationIssue[];
};

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile<StationCollection>(schema as object);

const URL_SCHEME = /^https?:\/\//i;

export function isSafeHttpUrl(value: string): boolean {
  if (!URL_SCHEME.test(value) || value.length > 500) return false;
  try {
    const url = new URL(value);
    // Block credentials and javascript:/data:/file: in disguise.
    if (url.username || url.password) return false;
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Semantic validation on top of JSON Schema: cross-station uniqueness,
 * stream presence, unknown-property policy and safe URLs. JSON Schema
 * alone cannot enforce these — see docs/STATION_FORMAT.md.
 */
export function semanticValidate(doc: StationCollection): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const seenIds = new Map<string, number>();
  const seenStreams = new Map<string, { station: string; index: number }>();

  doc.stations.forEach((station, index) => {
    const base = `stations[${index}]`;

    if (seenIds.has(station.id)) {
      const first = seenIds.get(station.id);
      issues.push({
        severity: 'error',
        message: `Station ${index + 1}: Duplicate identifier "${station.id}" (first seen at station ${Number(first) + 1}).`,
        path: `${base}.id`,
      });
    } else {
      seenIds.set(station.id, index);
    }

    if (!station.mp3URL && !station.aacURL) {
      issues.push({
        severity: 'error',
        message: `Station ${index + 1} ("${station.name}"): No supported stream URL provided — set mp3URL or aacURL.`,
        path: base,
      });
    }
    for (const key of ['mp3URL', 'aacURL', 'website', 'playlistURL', 'fallbackPlaylist'] as const) {
      const value = station[key];
      if (value && !isSafeHttpUrl(value)) {
        issues.push({
          severity: 'error',
          message: `Station ${index + 1}: ${key} is not a valid http(s) URL: "${value}".`,
          path: `${base}.${key}`,
        });
      }
    }
    (station.metadataURLs ?? []).forEach((url, i) => {
      if (!isSafeHttpUrl(url)) {
        issues.push({
          severity: 'error',
          message: `Station ${index + 1}: metadataURLs[${i}] is not a valid http(s) URL.`,
          path: `${base}.metadataURLs[${i}]`,
        });
      }
    });

    // Duplicate stream URLs ACROSS stations (same URL twice within one
    // station is legitimate: primary + fallback quality).
    for (const key of ['mp3URL', 'aacURL'] as const) {
      const value = station[key];
      if (!value) continue;
      const previous = seenStreams.get(value);
      if (previous) {
        issues.push({
          severity: 'warning',
          message: `Stream URL is shared by "${previous.station}" and "${station.name}" (${key}).`,
          path: `${base}.${key}`,
        });
      } else {
        seenStreams.set(value, { station: station.name, index });
      }
    }
  });

  return issues;
}

/** Unknown-property policy: warn, never silently discard (see STATION_FORMAT.md). */
export function unknownPropertyIssues(doc: Record<string, unknown>): ValidationIssue[] {
  const known = new Set(['format', 'schemaVersion', 'name', 'description', 'stations']);
  const stationKnown = new Set([
    'id',
    'name',
    'flag',
    'countryCode',
    'website',
    'playlistURL',
    'mp3URL',
    'aacURL',
    'metadataURLs',
    'fallbackPlaylist',
    'accentHex',
  ]);
  const issues: ValidationIssue[] = [];
  for (const key of Object.keys(doc)) {
    if (!known.has(key)) {
      issues.push({ severity: 'warning', message: `Unknown top-level property "${key}" — it will be preserved on import but the app may ignore it.` });
    }
  }
  if (Array.isArray(doc['stations'])) {
    (doc['stations'] as Record<string, unknown>[]).forEach((station, i) => {
      for (const key of Object.keys(station)) {
        if (!stationKnown.has(key)) {
          issues.push({ severity: 'warning', message: `Station ${i + 1}: unknown property "${key}" — preserved on import, ignored by the app.` });
        }
      }
    });
  }
  return issues;
}

/** Full pipeline: JSON Schema + semantic + unknown properties. */
export function validateCollectionText(text: string): ValidationResult & { doc?: StationCollection } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return { valid: false, issues: [{ severity: 'error', message: `Invalid JSON: ${(error as Error).message}` }] };
  }
  if (typeof parsed === 'object' && parsed !== null && 'format' in parsed) {
    const format = (parsed as Record<string, unknown>)['format'];
    if (format !== FORMAT_ID) {
      return {
        valid: false,
        issues: [
          {
            severity: 'error',
            message:
              format === 'rockfm-backup-1' || format === 'rockfm-backup-2'
                ? `This is a complete Rock Radio application backup (${String(format)}), not a station collection. Extract custom stations first (the importer can do this).`
                : `Unknown format "${String(format)}" — expected "${FORMAT_ID}".`,
          },
        ],
      };
    }
    if ('schemaVersion' in parsed && (parsed as Record<string, unknown>)['schemaVersion'] !== SCHEMA_VERSION) {
      return {
        valid: false,
        issues: [{ severity: 'error', message: `Unsupported schema version: ${String((parsed as Record<string, unknown>)['schemaVersion'])} (this site supports ${SCHEMA_VERSION}).` }],
      };
    }
  }

  const schemaValid = validate(parsed);
  const issues: ValidationIssue[] = [];
  if (!schemaValid) {
    for (const error of validate.errors ?? []) {
      issues.push({ severity: 'error', message: `${(error.instancePath || '(root)')}: ${error.message ?? 'schema violation'}` });
    }
    return { valid: false, issues };
  }
  const doc = parsed as StationCollection;
  issues.push(...unknownPropertyIssues(doc as unknown as Record<string, unknown>));
  issues.push(...semanticValidate(doc));
  return { valid: issues.every((i) => i.severity !== 'error'), issues, doc };
}

export function stationToCollection(station: Station, name = `Station: ${station.name}`): StationCollection {
  return { format: FORMAT_ID, schemaVersion: SCHEMA_VERSION, name, stations: [station] };
}

export { LIMITS };
