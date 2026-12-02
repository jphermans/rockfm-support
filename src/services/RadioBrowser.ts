import type { Station } from '../models/station.js';

/**
 * Radio Browser public API, called directly from the browser
 * (https://api.radio-browser.info — CORS-enabled by design).
 * Server resolution goes through the documented DNS round-robin
 * (all.api.radio-browser.info) with explicit fallback candidates,
 * never a single hardcoded server.
 */
const SERVER_RESOLVER = 'https://all.api.radio-browser.info/json/servers';
const FALLBACK_SERVERS = ['https://de1.api.radio-browser.info', 'https://nl1.api.radio-browser.info'];
const REQUEST_TIMEOUT_MS = 10_000;

export interface DiscoveryStation {
  stationuuid: string;
  name: string;
  url_resolved: string;
  url: string;
  homepage: string;
  favicon: string;
  tags: string;
  countrycode: string | null;
  language: string;
  codec: string;
  bitrate: number;
  votes: number;
  clickcount: number;
  lastcheckok: number;
}

export interface DiscoveryQuery {
  name?: string;
  countryCode?: string;
  tag?: string;
  codec?: string;
  limit?: number;
  offset?: number;
}

export type DiscoveryResult =
  | { kind: 'ok'; stations: DiscoveryStation[]; server: string }
  | { kind: 'error'; message: string; serversTried: string[] };

let cachedServer: string | null = null;

export async function resolveServer(): Promise<string[]> {
  if (cachedServer) return [cachedServer, ...FALLBACK_SERVERS];
  const candidates: string[] = [];
  try {
    const response = await fetchWithTimeout(SERVER_RESOLVER);
    if (response.ok) {
      const servers = (await response.json()) as { name: string }[];
      candidates.push(...servers.slice(0, 5).map((s) => `https://${s.name}`));
    }
  } catch {
    // fall through to static fallbacks
  }
  candidates.push(...FALLBACK_SERVERS);
  cachedServer = candidates[0] ?? FALLBACK_SERVERS[0] ?? '';
  return candidates;
}

async function fetchWithTimeout(url: string, signal?: AbortSignal): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }
  try {
    return await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'rockfm-support/1.0' } });
  } finally {
    clearTimeout(timeout);
  }
}

export async function searchStations(query: DiscoveryQuery, signal?: AbortSignal): Promise<DiscoveryResult> {
  const servers = await resolveServer();
  const serversTried: string[] = [];
  const parameters = new URLSearchParams({
    limit: String(Math.min(query.limit ?? 40, 100)),
    offset: String(query.offset ?? 0),
    hidebroken: 'true',
    order: 'votes',
    reverse: 'true',
  });
  if (query.name) parameters.set('name', query.name);
  if (query.countryCode) parameters.set('countrycode', query.countryCode);
  if (query.tag) parameters.set('tagList', query.tag);
  if (query.codec) parameters.set('codec', query.codec);

  for (const server of servers) {
    serversTried.push(server);
    try {
      const response = await fetchWithTimeout(`${server}/json/stations/search?${parameters}`, signal);
      if (!response.ok) continue;
      const stations = (await response.json()) as DiscoveryStation[];
      if (Array.isArray(stations)) {
        cachedServer = server;
        return { kind: 'ok', stations, server };
      }
    } catch {
      if (signal?.aborted) return { kind: 'error', message: 'Search cancelled.', serversTried };
      continue; // try the next server
    }
  }
  const reason = typeof navigator !== 'undefined' && !navigator.onLine ? 'You appear to be offline.' : 'All Radio Browser servers could not be reached (network, CORS or outage).';
  return { kind: 'error', message: `${reason} Manual station configuration remains fully available.`, serversTried };
}

/** Map a Radio Browser result to the shared Rock Radio station model. */
export function toRockFmStation(result: DiscoveryStation): Omit<Station, 'accentHex'> & { accentHex?: string } {
  return {
    id: `rb-${result.stationuuid.slice(0, 12)}`,
    name: result.name.trim().slice(0, 60),
    flag: countryFlag(result.countrycode ?? ''),
    countryCode: result.countrycode ?? undefined,
    website: result.homepage || undefined,
    mp3URL: /mp3|mpeg/i.test(result.codec) || !/aac/i.test(result.codec) ? result.url_resolved || result.url : undefined,
    aacURL: /aac/i.test(result.codec) ? result.url_resolved || result.url : undefined,
  };
}

export function countryFlag(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return '📻';
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
