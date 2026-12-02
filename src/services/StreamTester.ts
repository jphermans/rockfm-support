/**
 * Optional radio stream preview using the HTML audio element.
 * Honesty contract (docs/KNOWN_LIMITATIONS.md):
 *  - a successful browser test does NOT guarantee native iOS playback;
 *  - a failed browser test does NOT prove the station is broken;
 *  - playback only starts from an explicit user action;
 *  - only one preview stream plays at a time.
 */
export type StreamStatus =
  | 'not-tested'
  | 'connecting'
  | 'buffering'
  | 'playing'
  | 'stopped'
  | 'connection-failed'
  | 'unsupported-format'
  | 'browser-restriction'
  | 'unknown';

export interface StreamTestState {
  status: StreamStatus;
  detail: string;
  /** URL syntax validity — independent of playback. */
  urlValid: boolean;
}

let activeAudio: HTMLAudioElement | null = null;

export function stopPreview(): void {
  activeAudio?.pause();
  if (activeAudio) {
    activeAudio.src = '';
    activeAudio = null;
  }
}

export function previewStream(
  url: string,
  onState: (state: StreamTestState) => void,
): () => void {
  stopPreview();
  if (!/^https?:\/\//i.test(url)) {
    onState({ status: 'not-tested', detail: 'URL is not http(s) — the native app only plays http(s) streams.', urlValid: false });
    return () => stopPreview();
  }
  onState({ status: 'connecting', detail: 'Contacting the stream server…', urlValid: true });

  const audio = new Audio();
  activeAudio = audio;
  audio.preload = 'none';
  audio.src = url;

  const timeout = setTimeout(() => {
    if (audio.readyState < 2) {
      onState({ status: 'connection-failed', detail: 'Timed out after 15 s. The server may be down, blocking browsers, or the stream is HTTPS-incompatible.', urlValid: true });
      stopPreview();
    }
  }, 15_000);

  audio.addEventListener('loadstart', () => onState({ status: 'connecting', detail: 'Connecting…', urlValid: true }));
  audio.addEventListener('waiting', () => onState({ status: 'buffering', detail: 'Buffering…', urlValid: true }));
  audio.addEventListener('playing', () => {
    clearTimeout(timeout);
    onState({ status: 'playing', detail: 'Playing in this browser. Note: this does not guarantee native app playback.', urlValid: true });
  });
  audio.addEventListener('error', () => {
    clearTimeout(timeout);
    const code = audio.error?.code;
    const detail =
      code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED
        ? 'The browser cannot decode this stream format (codec or CORS). The native app may still play it.'
        : code === MediaError.MEDIA_ERR_NETWORK
          ? 'Network error while fetching the stream.'
          : 'The browser refused to load this stream (mixed content, CORS or format).';
    onState({ status: code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED ? 'unsupported-format' : 'connection-failed', detail, urlValid: true });
    stopPreview();
  });
  audio.addEventListener('abort', () => {
    clearTimeout(timeout);
    onState({ status: 'stopped', detail: 'Stopped.', urlValid: true });
  });

  audio.play().catch(() => {
    clearTimeout(timeout);
    onState({ status: 'browser-restriction', detail: 'The browser blocked autoplay or the load (mixed content / CORS). This is a browser limitation, not proof the station is broken.', urlValid: true });
    stopPreview();
  });

  return () => {
    clearTimeout(timeout);
    stopPreview();
    onState({ status: 'stopped', detail: 'Stopped.', urlValid: true });
  };
}
