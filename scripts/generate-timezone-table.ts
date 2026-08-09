/**
 * Builds an IANA timezone -> approximate coordinates table.
 *
 * A timezone is the privacy-preserving way to place a visitor on a world map:
 * the browser reports it directly, it needs no IP lookup, and it resolves only
 * to a region of a country.
 *
 * Input : data/zone1970.tab  (IANA tzdb: country codes, coordinates, zone name)
 *         data/backward      (IANA tzdb: Link lines for renamed/legacy zones)
 * Output: src/generated/timezone-coordinates.ts
 *
 * Run: bun run generate:timezones
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

/** Parses one ISO 6709 latitude or longitude field, e.g. "+4230" or "-0343512". */
function parseIso6709(field: string, degreeDigits: number): number {
  const sign = field[0] === "-" ? -1 : 1;
  const digits = field.slice(1);
  const degrees = Number(digits.slice(0, degreeDigits));
  const minutes = Number(digits.slice(degreeDigits, degreeDigits + 2));
  const seconds = digits.length > degreeDigits + 2 ? Number(digits.slice(degreeDigits + 2, degreeDigits + 4)) : 0;
  return sign * (degrees + minutes / 60 + seconds / 3600);
}

/** Splits "+4230+00131" into its latitude and longitude halves. */
function parseCoordinates(value: string): { lat: number; lng: number } {
  const splitAt = value.slice(1).search(/[+-]/) + 1;
  const latField = value.slice(0, splitAt);
  const lngField = value.slice(splitAt);
  return {
    lat: parseIso6709(latField, 2),
    lng: parseIso6709(lngField, 3),
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function main(): void {
  const zoneTab = readFileSync(new URL("../data/zone1970.tab", import.meta.url), "utf8");
  const backward = readFileSync(new URL("../data/backward", import.meta.url), "utf8");

  const zones: Record<string, [number, number, string]> = {};
  for (const line of zoneTab.split("\n")) {
    if (!line || line.startsWith("#")) continue;
    const [countries, coordinates, zone] = line.split("\t");
    if (!zone || !coordinates) continue;
    const { lat, lng } = parseCoordinates(coordinates.trim());
    // zone1970.tab lists every country that shares the zone; the first one is
    // the primary country for that zone.
    const country = countries.split(",")[0].trim();
    zones[zone.trim()] = [round(lat), round(lng), country];
  }

  // Legacy names. Browsers on older systems still report e.g. "Asia/Calcutta".
  const aliases: Record<string, string> = {};
  for (const line of backward.split("\n")) {
    if (!line.startsWith("Link")) continue;
    const parts = line.split(/\s+/).filter(Boolean);
    const target = parts[1];
    const name = parts[2];
    if (!target || !name || !zones[target]) continue;
    aliases[name] = target;
  }

  const zoneEntries = Object.keys(zones)
    .sort()
    .map((zone) => `  ${JSON.stringify(zone)}: [${zones[zone][0]}, ${zones[zone][1]}, ${JSON.stringify(zones[zone][2])}],`)
    .join("\n");
  const aliasEntries = Object.keys(aliases)
    .sort()
    .map((name) => `  ${JSON.stringify(name)}: ${JSON.stringify(aliases[name])},`)
    .join("\n");

  const out = `// GENERATED FILE — do not edit by hand.
// Source: IANA time zone database (zone1970.tab, backward). Public domain.
// Regenerate: bun run generate:timezones

/** IANA zone name -> [latitude, longitude, ISO 3166-1 alpha-2 country]. */
export const TIMEZONE_COORDINATES: Record<string, [number, number, string]> = {
${zoneEntries}
};

/** Legacy or renamed zone name -> current zone name. */
export const TIMEZONE_ALIASES: Record<string, string> = {
${aliasEntries}
};
`;

  mkdirSync(new URL("../src/generated/", import.meta.url), { recursive: true });
  writeFileSync(new URL("../src/generated/timezone-coordinates.ts", import.meta.url), out);
  console.log(`zones: ${Object.keys(zones).length}, aliases: ${Object.keys(aliases).length}`);
  for (const probe of ["Europe/Zagreb", "America/New_York", "Asia/Tokyo", "Australia/Sydney", "Asia/Calcutta"]) {
    const resolved = zones[probe] ?? zones[aliases[probe]];
    console.log(`  ${probe} -> ${resolved ? resolved.join(", ") : "MISSING"}`);
  }
}

main();
