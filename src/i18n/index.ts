/**
 * Lightweight i18n: UI strings for the interactive tools.
 * English is the default and the fallback for missing keys
 * (documented in docs/KNOWN_LIMITATIONS.md — DE/FR currently
 * fall back to English). Station data is never translated.
 */
export type Locale = 'en' | 'nl' | 'de' | 'fr';
export const LOCALES: Locale[] = ['en', 'nl', 'de', 'fr'];
export const DEFAULT_LOCALE: Locale = 'en';

const en = {
  nav_home: 'Home',
  nav_hub: 'Station Hub',
  nav_collections: 'Collections',
  nav_docs: 'Documentation',
  nav_support: 'Support',
  nav_releases: 'Releases',
  nav_privacy: 'Privacy',
  theme_label: 'Theme',
  language_label: 'Language',
  save: 'Save',
  copy: 'Copy',
  download: 'Download',
  share: 'Share',
  reset: 'Reset',
  import: 'Import',
  export: 'Export',
  validate: 'Validate',
  valid: 'Valid',
  invalid: 'Invalid',
  add_to_collection: 'Add to collection',
  preview: 'Preview',
  tools_generator: 'Station Generator',
  tools_builder: 'Collection Builder',
  tools_discovery: 'Radio Discovery',
  tools_editor: 'JSON Editor',
  tools_validator: 'JSON Validator',
  tools_stream: 'Stream Tester',
  tools_metadata: 'Metadata Assistant',
  vu_disclaimer: 'Decorative meter — not an audio measurement.',
} as const;

export type TranslationKey = keyof typeof en;

const nl: Partial<Record<TranslationKey, string>> = {
  nav_home: 'Start',
  nav_hub: 'Station Hub',
  nav_collections: 'Collecties',
  nav_docs: 'Documentatie',
  nav_support: 'Ondersteuning',
  nav_releases: 'Releases',
  nav_privacy: 'Privacy',
  theme_label: 'Thema',
  language_label: 'Taal',
  save: 'Bewaren',
  copy: 'Kopiëren',
  download: 'Downloaden',
  share: 'Delen',
  reset: 'Resetten',
  import: 'Importeren',
  export: 'Exporteren',
  validate: 'Valideren',
  valid: 'Geldig',
  invalid: 'Ongeldig',
  add_to_collection: 'Aan collectie toevoegen',
  preview: 'Voorbeeld',
  tools_generator: 'Station Generator',
  tools_builder: 'Collectie Bouwer',
  tools_discovery: 'Radio Ontdekken',
  tools_editor: 'JSON Editor',
  tools_validator: 'JSON Validator',
  tools_stream: 'Stream Tester',
  tools_metadata: 'Metadata Assistent',
  vu_disclaimer: 'Decoratieve meter — geen audiometing.',
};

const dictionaries: Record<Locale, Partial<Record<TranslationKey, string>>> = {
  en,
  nl,
  de: {}, // fallback → en (see KNOWN_LIMITATIONS.md)
  fr: {}, // fallback → en
};

export function t(locale: Locale, key: TranslationKey): string {
  return dictionaries[locale]?.[key] ?? en[key];
}

export function detectLocale(): Locale {
  try {
    const stored = localStorage.getItem('rockfm.pref.lang');
    if (stored && LOCALES.includes(stored as Locale)) return stored as Locale;
  } catch { /* private mode */ }
  if (typeof navigator !== 'undefined' && navigator.language) {
    const prefix = navigator.language.slice(0, 2).toLowerCase();
    if (LOCALES.includes(prefix as Locale)) return prefix as Locale;
  }
  return DEFAULT_LOCALE;
}
