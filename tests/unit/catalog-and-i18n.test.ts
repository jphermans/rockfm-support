import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { t } from '../../src/i18n/index.js';
import { detectLocaleFallback } from './locale-helpers.js';

describe('i18n', () => {
  it('falls back to English for missing keys and locales', () => {
    expect(t('nl', 'nav_home')).toBe('Start');
    expect(t('de', 'nav_home')).toBe('Home'); // de has no dictionary → en fallback
    expect(t('fr', 'vu_disclaimer')).toContain('Decorative');
  });

  it('keeps every locale usable without a dictionary', () => {
    expect(t('en', 'tools_generator')).toBe('Station Generator');
    expect(t('nl', 'tools_generator')).toBe('Station Generator');
  });
});

describe('locale detection fallback', () => {
  it('picks a supported locale and defaults to en', () => {
    expect(detectLocaleFallback('nl-BE')).toBe('nl');
    expect(detectLocaleFallback('de-DE')).toBe('de');
    expect(detectLocaleFallback('xx-XX')).toBe('en');
    expect(detectLocaleFallback('en-US')).toBe('en');
  });
});

describe('catalog generation (integration)', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
  const catalog = JSON.parse(readFileSync(join(root, 'public', 'collections', 'index.json'), 'utf8'));

  it('has the catalog envelope and real station counts', () => {
    expect(catalog.format).toBe('rockfm-collection-catalog');
    expect(catalog.schemaVersion).toBe(1);
    expect(catalog.collections.length).toBeGreaterThanOrEqual(6);
    for (const entry of catalog.collections) {
      const file = JSON.parse(readFileSync(join(root, 'public', 'collections', entry.path), 'utf8'));
      expect(file.stations).toHaveLength(entry.stationCount);
    }
  });

  it('uses only safe relative paths', () => {
    for (const entry of catalog.collections) {
      expect(entry.path).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*\.json$/);
      expect(entry.path.startsWith('/')).toBe(false);
      expect(entry.path.includes('..')).toBe(false);
    }
  });

  it('resolves collection URLs relative to the catalog URL', () => {
    const catalogUrl = 'https://jphermans.github.io/rockfm-support/collections/index.json';
    for (const entry of catalog.collections) {
      const resolved = new URL(entry.path, catalogUrl).toString();
      expect(resolved.startsWith('https://jphermans.github.io/rockfm-support/collections/')).toBe(true);
      expect(resolved.endsWith(entry.path)).toBe(true);
    }
  });
});
