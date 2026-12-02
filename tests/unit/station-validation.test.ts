import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateCollectionText, isSafeHttpUrl } from '../../src/services/StationValidation.js';
import { importStationJson, serialize, collectionFilename, sanitizeFilename } from '../../src/services/ImportExport.js';

const fixture = (name: string): string =>
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'fixtures', name), 'utf8');

describe('station validation', () => {
  it('accepts a valid MP3-only collection', () => {
    const result = validateCollectionText(fixture('valid/basic.json'));
    expect(result.valid).toBe(true);
    expect(result.issues.filter((i) => i.severity === 'error')).toHaveLength(0);
  });

  it('accepts a valid AAC-only station', () => {
    const result = validateCollectionText(fixture('valid/aac-only.json'));
    expect(result.valid).toBe(true);
  });

  it('rejects duplicate station identifiers', () => {
    const result = validateCollectionText(fixture('invalid/duplicates-and-no-stream.json'));
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.message.includes('Duplicate identifier "custom-dup"'))).toBe(true);
  });

  it('rejects a station without any stream URL', () => {
    const result = validateCollectionText(fixture('invalid/duplicates-and-no-stream.json'));
    expect(result.issues.some((i) => i.message.includes('No supported stream URL provided'))).toBe(true);
  });

  it('rejects javascript: URLs, bad country codes and bad colors', () => {
    const result = validateCollectionText(fixture('invalid/bad-values.json'));
    expect(result.valid).toBe(false);
    // The schema pattern and/or the semantic URL check reject it — either way
    // the offending field is named.
    expect(result.issues.some((i) => i.severity === 'error' && i.message.includes('mp3URL'))).toBe(true);
    expect(result.issues.some((i) => i.severity === 'error' && /countryCode/.test(i.message))).toBe(true);
  });

  it('rejects unsupported schema versions explicitly', () => {
    const result = validateCollectionText(fixture('invalid/future-schema-version.json'));
    expect(result.valid).toBe(false);
    expect(result.issues.some((i) => i.message.includes('Unsupported schema version: 3'))).toBe(true);
  });

  it('refuses to mistake a full application backup for a collection', () => {
    const result = validateCollectionText(fixture('legacy/rockfm-backup-1.json'));
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.message).toContain('application backup');
  });

  it('rejects invalid JSON with a parse message', () => {
    const result = validateCollectionText('{ not json');
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.message).toContain('Invalid JSON');
  });

  it('warns about unknown properties instead of discarding them', () => {
    const doc = JSON.stringify({
      format: 'rockfm-stations',
      schemaVersion: 1,
      name: 'X',
      mystery: true,
      stations: [{ id: 'a-b', name: 'A', flag: '📻', mp3URL: 'https://a.example.com/x', accentHex: '#112233', extra: 1 }],
    });
    const result = validateCollectionText(doc);
    expect(result.valid).toBe(true);
    expect(result.issues.some((i) => i.message.includes('unknown property'))).toBe(true);
  });
});

describe('URL safety', () => {
  it('allows http and https without credentials', () => {
    expect(isSafeHttpUrl('http://stream.example.com:8440/stats')).toBe(true);
    expect(isSafeHttpUrl('https://a.b/c?d=e')).toBe(true);
  });
  it('blocks dangerous schemes and credential URLs', () => {
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,hi')).toBe(false);
    expect(isSafeHttpUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeHttpUrl('https://user:pass@example.com/')).toBe(false);
    expect(isSafeHttpUrl('not a url')).toBe(false);
  });
});

describe('import / export round trip', () => {
  it('round-trips a valid collection without loss', () => {
    const original = fixture('valid/basic.json');
    const outcome = importStationJson(original);
    expect(outcome.kind).toBe('collection');
    if (outcome.kind !== 'collection') return;
    const again = importStationJson(serialize(outcome.collection));
    expect(again.kind).toBe('collection');
    if (again.kind !== 'collection') return;
    expect(again.collection).toEqual(outcome.collection);
  });

  it('extracts custom stations from a legacy rockfm-backup-1 file', () => {
    const outcome = importStationJson(fixture('legacy/rockfm-backup-1.json'));
    expect(outcome.kind).toBe('legacy-backup');
    if (outcome.kind !== 'legacy-backup') return;
    expect(outcome.collection.stations).toHaveLength(1);
    expect(outcome.collection.stations[0]?.id).toBe('custom-backup-station');
    expect(outcome.note).toContain('backup');
  });

  it('wraps a native custom-stations array export', () => {
    const outcome = importStationJson(fixture('legacy/custom-stations-array.json'));
    expect(outcome.kind).toBe('native-custom-array');
    if (outcome.kind !== 'native-custom-array') return;
    expect(outcome.collection.stations[0]?.aacURL).toContain('.aac');
  });

  it('refuses oversized documents', () => {
    const outcome = importStationJson('['.repeat(6 * 1024 * 1024));
    expect(outcome.kind).toBe('error');
    if (outcome.kind === 'error') expect(outcome.message).toContain('too large');
  });
});

describe('filenames', () => {
  it('sanitizes names into safe download filenames', () => {
    expect(sanitizeFilename('Belgian Rock — Édition!')).toBe('belgian-rock-e-dition');
    expect(collectionFilename({ format: 'rockfm-stations', schemaVersion: 1, name: 'Heavy Metal', stations: [] })).toBe(
      'rockfm-collection-heavy-metal.json',
    );
  });
});
