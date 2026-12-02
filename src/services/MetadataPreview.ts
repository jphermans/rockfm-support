/**
 * Metadata endpoint preview: fetches a metadata URL when the user asks,
 * renders the raw body as TEXT ONLY (never HTML — XSS rule), and parses
 * known Icecast/Shoutcast shapes for a quick readability verdict.
 * A CORS failure is reported as "verification blocked", not as a broken
 * provider, and the user can still save a valid configuration.
 */
export interface MetadataPreviewResult {
  ok: boolean;
  httpStatus?: number;
  rawText?: string;
  parsedTrack?: string;
  message: string;
}

const MAX_PREVIEW_BYTES = 256 * 1024;

export async function previewMetadata(url: string, signal?: AbortSignal): Promise<MetadataPreviewResult> {
  if (!/^https?:\/\//i.test(url)) {
    return { ok: false, message: 'URL is not http(s).' };
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  signal?.addEventListener('abort', () => controller.abort(), { once: true });
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json, text/plain' } });
    const text = (await response.text()).slice(0, MAX_PREVIEW_BYTES);
    return {
      ok: response.ok,
      httpStatus: response.status,
      rawText: text,
      parsedTrack: parseTrack(text),
      message: response.ok ? 'Endpoint responded.' : `Endpoint answered HTTP ${response.status}.`,
    };
  } catch {
    const aborted = signal?.aborted;
    return {
      ok: false,
      message: aborted
        ? 'Request cancelled.'
        : 'Could not fetch the endpoint from the browser (CORS, mixed content, network or the server may be down). This does NOT prove the app cannot use it — the native app is not bound by browser CORS. You can still save this configuration.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

/** Parse known Icecast/Shoutcast shapes into "Artist - Title" when possible. */
export function parseTrack(text: string): string | undefined {
  try {
    const data = JSON.parse(text) as Record<string, unknown>;
    const shoutcastTitle = data['songtitle'];
    if (typeof shoutcastTitle === 'string') return shoutcastTitle;
    const icestats = data['icestats'] as Record<string, unknown> | undefined;
    const source = icestats?.['source'] as Record<string, unknown> | undefined;
    if (source) {
      const artist = typeof source['artist'] === 'string' ? source['artist'] : '';
      const title = typeof source['title'] === 'string' ? source['title'] : '';
      if (title) return artist ? `${artist} - ${title}` : title;
    }
    if (typeof data['title'] === 'string') return data['title'] as string;
  } catch {
    return undefined; // not JSON — could be HTML; we never render it as HTML
  }
  return undefined;
}
