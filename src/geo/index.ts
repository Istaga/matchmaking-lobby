import { TIMEZONE_ALIASES, TIMEZONE_COORDINATES } from "../generated/timezone-coordinates";

export { TIMEZONE_ALIASES, TIMEZONE_COORDINATES };

export interface TimezoneLocation {
  /** Approximate latitude of the zone's reference city. */
  lat: number;
  /** Approximate longitude of the zone's reference city. */
  lng: number;
  /** ISO 3166-1 alpha-2 country code of the zone. */
  country: string;
  /** The canonical IANA zone the input resolved to. */
  zone: string;
}

/**
 * Maps an IANA timezone to approximate coordinates.
 *
 * This is the privacy-preserving way to place a visitor on a world map. The
 * browser reports the zone directly, so no IP address and no geolocation
 * permission is needed, and the result is only accurate to a region.
 *
 * Returns null for an unknown zone.
 */
export function timezoneToLocation(timezone: string | null | undefined): TimezoneLocation | null {
  if (!timezone) return null;
  const zone = TIMEZONE_ALIASES[timezone] ?? timezone;
  const entry = TIMEZONE_COORDINATES[zone];
  if (!entry) return null;
  return { lat: entry[0], lng: entry[1], country: entry[2], zone };
}

/** Reads the browser's IANA timezone. Returns null outside a browser. */
export function getBrowserTimezone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
  } catch {
    return null;
  }
}
