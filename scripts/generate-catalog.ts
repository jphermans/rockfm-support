/**
 * Generates public/collections/index.json from the collection files.
 * Run: npm run catalog (node --experimental-strip-types).
 * Station counts are derived from the actual files, never hand-maintained.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const collectionsDir = join(root, 'public', 'collections');
const catalogPath = join(collectionsDir, 'index.json');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.json') && entry !== 'index.json') out.push(full);
  }
  return out;
}

const collections: unknown[] = [];
for (const file of walk(collectionsDir)) {
  const doc = JSON.parse(readFileSync(file, 'utf8')) as {
    format?: string;
    schemaVersion?: number;
    name?: string;
    description?: string;
    stations?: { countryCode?: string; id?: string }[];
  };
  if (doc.format !== 'rockfm-stations') {
    throw new Error(`${relative(collectionsDir, file)}: format must be "rockfm-stations"`);
  }
  if (doc.schemaVersion !== 1) {
    throw new Error(`${relative(collectionsDir, file)}: unsupported schemaVersion ${doc.schemaVersion}`);
  }
  if (!Array.isArray(doc.stations) || doc.stations.length === 0) {
    throw new Error(`${relative(collectionsDir, file)}: no stations`);
  }
  // Path safety: relative, normalized, no traversal.
  const path = relative(collectionsDir, file).split(sep).join('/');
  const normalized = normalize(path);
  if (normalized.startsWith('..') || normalized.includes('../') || normalized.startsWith('/')) {
    throw new Error(`Unsafe collection path: ${path}`);
  }
  const id = path.replace(/\.json$/, '').split('/').pop()!.replace(/[^a-z0-9-]/g, '-') as string;
  const countryCodes = [...new Set(doc.stations.map((s) => s.countryCode).filter(Boolean))] as string[];
  collections.push({
    id,
    name: doc.name ?? id,
    description: doc.description ?? '',
    categories: countryCodes.length === 1 ? ['Rock', countryCodes[0]] : ['Rock', 'International'],
    countryCodes,
    stationCount: doc.stations.length,
    collectionVersion: 1,
    path,
  });
}

collections.sort((a, b) => String((a as { name: string }).name).localeCompare(String((b as { name: string }).name)));
const catalog = {
  format: 'rockfm-collection-catalog',
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  collections,
};
writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + '\n');
console.log(`Catalog written: ${collections.length} collections → ${relative(root, catalogPath)}`);
