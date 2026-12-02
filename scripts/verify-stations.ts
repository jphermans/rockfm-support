/**
 * Optional scheduled station verification (GitHub Actions): checks that
 * public collection stream/metadata endpoints are reachable with
 * conservative limits. Reachability only — NEVER reported as "verified
 * playback". SSRF-hardened: only public http(s) URLs, no redirects to
 * private networks, response size caps.
 * Run: npm run verify:stations
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIMEOUT_MS = 10_000;
const CONCURRENCY = 4;
const MAX_REDIRECTS = 3;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.json') && entry !== 'index.json') out.push(full);
  }
  return out;
}

function isPrivateHost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    /^127\./.test(hostname) ||
    /^10\./.test(hostname) ||
    /^192\.168\./.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(hostname) ||
    /^169\.254\./.test(hostname) ||
    /^0\./.test(hostname) ||
    hostname === '[::1]' ||
    hostname.startsWith('fe80:') ||
    hostname.startsWith('fc') ||
    hostname.startsWith('fd')
  );
}

function assertSafeUrl(raw: string): URL {
  const url = new URL(raw);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`scheme ${url.protocol}`);
  if (url.username || url.password) throw new Error('credentials in URL');
  if (isPrivateHost(url.hostname)) throw new Error(`private host ${url.hostname}`);
  return url;
}

interface CheckResult {
  station: string;
  kind: 'stream' | 'metadata';
  url: string;
  ok: boolean;
  status?: number;
  error?: string;
}

async function checkHead(raw: string, station: string, kind: 'stream' | 'metadata'): Promise<CheckResult> {
  let target: URL;
  try {
    target = assertSafeUrl(raw);
  } catch (error) {
    return { station, kind, url: raw, ok: false, error: `unsafe URL (${(error as Error).message})` };
  }
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(target, { method: 'HEAD', signal: controller.signal, redirect: 'manual' });
      clearTimeout(timer);
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) return { station, kind, url: raw, ok: false, error: `redirect without location (${response.status})` };
        target = assertSafeUrl(new URL(location, target).toString()); // rejects private redirect targets
        continue;
      }
      return { station, kind, url: raw, ok: response.status < 400, status: response.status };
    } catch (error) {
      clearTimeout(timer);
      return { station, kind, url: raw, ok: false, error: (error as Error).message };
    }
  }
  return { station, kind, url: raw, ok: false, error: 'too many redirects' };
}

interface Station {
  id: string;
  name: string;
  mp3URL?: string;
  aacURL?: string;
  metadataURLs?: string[];
}

const stations: Station[] = [];
for (const file of walk(join(root, 'public', 'collections'))) {
  const doc = JSON.parse(readFileSync(file, 'utf8')) as { stations: Station[] };
  stations.push(...doc.stations);
}

const queue: CheckResult[] = [];
const results: CheckResult[] = [];
for (const station of stations) {
  for (const stream of [station.mp3URL, station.aacURL]) {
    if (stream) queue.push({ station: station.id, kind: 'stream', url: stream, ok: false });
  }
  for (const meta of station.metadataURLs ?? []) {
    queue.push({ station: station.id, kind: 'metadata', url: meta, ok: false });
  }
}

console.log(`Verifying ${queue.length} URLs across ${stations.length} stations (reachability only)…`);
let index = 0;
async function worker(): Promise<void> {
  while (index < queue.length) {
    const job = queue[index++];
    if (job === undefined) continue;
    const result = await checkHead(job.url, job.station, job.kind);
    results.push(result);
    console.log(`${result.ok ? '✔' : '✘'} ${result.station} [${result.kind}] ${result.status ?? result.error ?? ''} ${result.url}`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

const failed = results.filter((r) => !r.ok);
const report = {
  generatedAt: new Date().toISOString(),
  scope: 'endpoint reachability (HTTP HEAD) — not playback verification',
  total: results.length,
  failed: failed.length,
  results,
};
writeFileSync(join(root, 'public', 'station-health.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`\nDone: ${results.length - failed.length}/${results.length} reachable. Report: public/station-health.json`);
console.log('Note: a failed HEAD check does NOT remove a station and does NOT prove playback failure.');
if (failed.length > 0) process.exitCode = 0; // deliberately non-blocking (see docs/KNOWN_LIMITATIONS.md)
