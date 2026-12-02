/**
 * Validates every public collection against the shared JSON Schema +
 * semantic rules (same code path as the website and the tests).
 * Run: npm run validate:collections
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const schema = JSON.parse(readFileSync(join(root, 'public', 'schemas', 'rockfm-stations-v1.schema.json'), 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.json') && entry !== 'index.json') out.push(full);
  }
  return out;
}

let failures = 0;
const files = walk(join(root, 'public', 'collections'));
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  let doc: Record<string, unknown>;
  try {
    doc = JSON.parse(text);
  } catch (error) {
    console.error(`✘ ${file}: invalid JSON — ${error}`);
    failures++;
    continue;
  }
  if (!validate(doc)) {
    console.error(`✘ ${file}: schema errors:`, validate.errors?.map((e) => `${e.instancePath} ${e.message}`).join('; '));
    failures++;
    continue;
  }
  // Semantic: duplicate ids and duplicate stream URLs across stations.
  const stations = doc['stations'] as { id: string; mp3URL?: string; aacURL?: string }[];
  const ids = stations.map((s) => s.id);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (duplicates.length > 0) {
    console.error(`✘ ${file}: duplicate station ids: ${[...new Set(duplicates)].join(', ')}`);
    failures++;
    continue;
  }
  const streams = stations.flatMap((s) => [s.mp3URL, s.aacURL].filter(Boolean)) as string[];
  const streamDuplicates = streams.filter((url, i) => streams.indexOf(url) !== i);
  if (streamDuplicates.length > 0) {
    console.warn(`⚠ ${file}: stream URLs shared across stations: ${[...new Set(streamDuplicates)].join(', ')}`);
  }
  console.log(`✔ ${file}: ${stations.length} stations valid`);
}

if (failures > 0) {
  console.error(`\n${failures} collection file(s) failed validation.`);
  process.exit(1);
}
console.log(`\nAll ${files.length} public collections are valid.`);
