/**
 * Rock Radio shared station model — mirrors the native SwiftUI `Station`
 * wire model (StationCatalog.WireStation, catalog format rockfm-stations-1)
 * one-to-one. See docs/STATION_FORMAT.md.
 */
export interface Station {
  id: string;
  name: string;
  /** Flag emoji shown next to the station. */
  flag: string;
  /** ISO 3166-1 alpha-2, optional in the native model. */
  countryCode?: string;
  website?: string;
  playlistURL?: string;
  /** At least one of mp3URL/aacURL must be present (semantic rule). */
  mp3URL?: string;
  aacURL?: string;
  /** Icecast/Shoutcast metadata endpoints, tried in order. */
  metadataURLs?: string[];
  fallbackPlaylist?: string;
  /** #RRGGBB accent color. */
  accentHex: string;
}

export interface StationCollection {
  format: 'rockfm-stations';
  schemaVersion: 1;
  name: string;
  description?: string;
  stations: Station[];
}

export const FORMAT_ID = 'rockfm-stations';
export const SCHEMA_VERSION = 1;
export const CURRENT_SCHEMA_URL =
  'https://jphermans.github.io/rockfm-support/schemas/rockfm-stations-v1.schema.json';

/** Limits shared with the JSON Schema. */
export const LIMITS = {
  maxStationsPerCollection: 500,
  maxIdLength: 49,
  maxNameLength: 60,
  maxImportBytes: 5 * 1024 * 1024,
} as const;

/**
 * Metadata provider styles the native app understands today
 * (StreamProviders.swift + MetadataScheduler; see docs/SOURCE_ANALYSIS.md).
 * Used by the Metadata Assistant to label endpoint kinds.
 */
export const METADATA_PROVIDER_IDS = [
  'shoutcast-json',
  'icecast-xsl',
  'icy-title',
  'custom-json',
  'radio-paradise',
  'somafm',
  'kexp',
  'fip-rock',
  'onlineradiobox',
  'rockfm-playlist',
] as const;
export type MetadataProviderId = (typeof METADATA_PROVIDER_IDS)[number];

export const PROVIDER_HINTS: Record<MetadataProviderId, string> = {
  'shoutcast-json': 'Shoutcast stats?json=1 — returns { "songtitle": "Artist - Title" }',
  'icecast-xsl': 'Icecast status-json.xsl — icestats.source with title/artist fields',
  'icy-title': 'ICY stream metadata read directly from the audio stream (no URL needed)',
  'custom-json': 'Custom JSON endpoint; the app parses known field shapes',
  'radio-paradise': 'Radio Paradise official API (station id paradise/rprock)',
  somafm: 'SomaFM channel JSON (station id metal)',
  kexp: 'KEXP now-playing API (station id kexp)',
  'fip-rock': 'FIP official API (station id fiprock)',
  'onlineradiobox': 'onlineradiobox.com playlist scrape (fallbackPlaylist)',
  'rockfm-playlist': 'Rock FM official playlist page (station id rockfm)',
};
