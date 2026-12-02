import { detectLocale, type Locale } from '../../src/i18n/index.js';

/**
 * Headless locale detection: mirrors detectLocale() without touching
 * localStorage/navigator (node test env). Maps a BCP47 tag to a supported
 * locale or the English default.
 */
export function detectLocaleFallback(tag: string): Locale {
  const prefix = tag.slice(0, 2).toLowerCase();
  const supported: Locale[] = ['en', 'nl', 'de', 'fr'];
  return (supported as string[]).includes(prefix) ? (prefix as Locale) : detectLocaleSafe();
}

function detectLocaleSafe(): Locale {
  // In node there is no navigator — the default path.
  return typeof navigator === 'undefined' ? 'en' : detectLocale();
}
