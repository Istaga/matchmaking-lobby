/**
 * Rasterizes Natural Earth land polygons into a compact run-length encoded
 * land mask, so the runtime library can draw a dot-matrix world map with
 * zero runtime dependencies and no data fetch.
 *
 * Input : data/land-110m.json   (world-atlas, TopoJSON, land only)
 * Output: src/generated/land-mask.ts
 *
 * Run: bun run generate:land
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";

// Grid geometry. The map is cropped at the poles: Antarctica and the high
// Arctic are mostly empty of users and cost vertical space.
const COLS = 168;
const ROWS = 74;
const LON_MIN = -180;
const LON_MAX = 180;
const LAT_MAX = 78;
const LAT_MIN = -56;

type Ring = Position[];

/** Axis-aligned bounding box, used to skip polygons that cannot contain a point. */
type BBox = { minLon: number; maxLon: number; minLat: number; maxLat: number };

function ringBBox(rings: Ring[]): BBox {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const ring of rings) {
    for (const [lon, lat] of ring) {
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
  }
  return { minLon, maxLon, minLat, maxLat };
}

function main(): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const topology = JSON.parse(
    readFileSync(new URL("../data/land-110m.json", import.meta.url), "utf8"),
  ) as Parameters<typeof feature>[0];
  // `objects.land` is a GeometryCollection, so `feature()` returns a FeatureCollection.
  const decoded = feature(topology, topology.objects.land) as
    | Feature<MultiPolygon | Polygon>
    | FeatureCollection<MultiPolygon | Polygon>;
  const landFeatures: Feature<MultiPolygon | Polygon>[] =
    decoded.type === "FeatureCollection" ? decoded.features : [decoded];

  // Split every MultiPolygon into per-polygon features with bounding boxes.
  // geoContains over the whole landmass is O(all rings) per probe; the bbox
  // pre-filter turns ~12k probes into a few dozen ring walks each.
  const polygons: { feature: Feature<Polygon>; bbox: BBox }[] = [];
  for (const landFeature of landFeatures) {
    const coordinates: Ring[][] =
      landFeature.geometry.type === "MultiPolygon"
        ? (landFeature.geometry.coordinates as Ring[][])
        : [landFeature.geometry.coordinates as Ring[]];
    for (const rings of coordinates) {
      polygons.push({
        feature: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: rings } },
        bbox: ringBBox(rings),
      });
    }
  }

  const lonStep = (LON_MAX - LON_MIN) / COLS;
  const latStep = (LAT_MAX - LAT_MIN) / ROWS;
  const rows: string[] = [];
  let landCells = 0;

  for (let row = 0; row < ROWS; row++) {
    // Sample the centre of the cell.
    const lat = LAT_MAX - (row + 0.5) * latStep;
    let line = "";
    for (let col = 0; col < COLS; col++) {
      const lon = LON_MIN + (col + 0.5) * lonStep;
      let isLand = false;
      for (const polygon of polygons) {
        const { bbox } = polygon;
        if (lon < bbox.minLon || lon > bbox.maxLon || lat < bbox.minLat || lat > bbox.maxLat) continue;
        if (geoContains(polygon.feature, [lon, lat])) {
          isLand = true;
          break;
        }
      }
      if (isLand) landCells++;
      line += isLand ? "1" : "0";
    }
    rows.push(line);
  }

  // Run-length encode each row as alternating run lengths in base36, starting
  // with a water run (possibly of length 0). Rows are joined with "|".
  const encodedRows = rows.map((line) => {
    const runs: number[] = [];
    let current = "0";
    let length = 0;
    for (const cell of line) {
      if (cell === current) {
        length++;
      } else {
        runs.push(length);
        current = cell;
        length = 1;
      }
    }
    runs.push(length);
    return runs.map((run) => run.toString(36)).join(".");
  });

  const encoded = encodedRows.join("|");
  const out = `// GENERATED FILE — do not edit by hand.
// Source: Natural Earth 110m land polygons, via world-atlas (public domain).
// Regenerate: bun run generate:land
//
// Run-length encoded land mask. Each row is a "."-separated list of run
// lengths in base36, alternating water/land and starting with water.
// Rows run north to south, columns west to east, over the lon/lat window below.

export const LAND_MASK_COLS = ${COLS};
export const LAND_MASK_ROWS = ${ROWS};
export const LAND_MASK_LON_MIN = ${LON_MIN};
export const LAND_MASK_LON_MAX = ${LON_MAX};
export const LAND_MASK_LAT_MIN = ${LAT_MIN};
export const LAND_MASK_LAT_MAX = ${LAT_MAX};

export const LAND_MASK_RLE =
  ${JSON.stringify(encoded)};
`;

  mkdirSync(new URL("../src/generated/", import.meta.url), { recursive: true });
  writeFileSync(new URL("../src/generated/land-mask.ts", import.meta.url), out);

  // Print an ASCII preview so the shape is verifiable without a browser.
  console.log(rows.map((line) => line.replace(/0/g, " ").replace(/1/g, "#")).join("\n"));
  console.log(
    `\nland cells: ${landCells}/${COLS * ROWS} (${((landCells / (COLS * ROWS)) * 100).toFixed(1)}%), encoded ${encoded.length} chars`,
  );
}

main();
