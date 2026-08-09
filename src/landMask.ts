import {
  LAND_MASK_COLS,
  LAND_MASK_LAT_MAX,
  LAND_MASK_LAT_MIN,
  LAND_MASK_LON_MAX,
  LAND_MASK_LON_MIN,
  LAND_MASK_RLE,
  LAND_MASK_ROWS,
} from "./generated/land-mask";

export const MAP_COLS = LAND_MASK_COLS;
export const MAP_ROWS = LAND_MASK_ROWS;

let cachedCells: Uint8Array | null = null;

/**
 * Decodes the run-length encoded land mask into one byte per grid cell.
 * The result is cached: the mask is a module constant, so one decode is enough.
 */
export function getLandCells(): Uint8Array {
  if (cachedCells) return cachedCells;
  const cells = new Uint8Array(LAND_MASK_COLS * LAND_MASK_ROWS);
  const rows = LAND_MASK_RLE.split("|");
  for (let row = 0; row < rows.length; row++) {
    let col = 0;
    let isLand = false; // every row starts with a water run
    for (const run of rows[row].split(".")) {
      const length = parseInt(run, 36);
      if (isLand) {
        for (let i = 0; i < length && col + i < LAND_MASK_COLS; i++) {
          cells[row * LAND_MASK_COLS + col + i] = 1;
        }
      }
      col += length;
      isLand = !isLand;
    }
  }
  cachedCells = cells;
  return cells;
}

/**
 * Builds one SVG path that draws every land cell as a small square.
 * One path node keeps the map at ~4000 marks without ~4000 DOM elements.
 */
export function buildLandPath(dotSize = 0.62): string {
  const cells = getLandCells();
  const inset = (1 - dotSize) / 2;
  const parts: string[] = [];
  for (let row = 0; row < LAND_MASK_ROWS; row++) {
    for (let col = 0; col < LAND_MASK_COLS; col++) {
      if (!cells[row * LAND_MASK_COLS + col]) continue;
      parts.push(`M${(col + inset).toFixed(2)} ${(row + inset).toFixed(2)}h${dotSize}v${dotSize}h-${dotSize}z`);
    }
  }
  return parts.join("");
}

export interface GridPoint {
  /** Column in grid units, continuous. */
  x: number;
  /** Row in grid units, continuous. */
  y: number;
  /** True when the coordinate sits outside the drawn window and was clamped. */
  clamped: boolean;
}

/** Projects degrees to grid units with an equirectangular projection. */
export function projectToGrid(lat: number, lng: number): GridPoint {
  const clampedLat = Math.max(LAND_MASK_LAT_MIN, Math.min(LAND_MASK_LAT_MAX, lat));
  let wrappedLng = lng;
  while (wrappedLng < LAND_MASK_LON_MIN) wrappedLng += 360;
  while (wrappedLng > LAND_MASK_LON_MAX) wrappedLng -= 360;
  return {
    x: ((wrappedLng - LAND_MASK_LON_MIN) / (LAND_MASK_LON_MAX - LAND_MASK_LON_MIN)) * LAND_MASK_COLS,
    y: ((LAND_MASK_LAT_MAX - clampedLat) / (LAND_MASK_LAT_MAX - LAND_MASK_LAT_MIN)) * LAND_MASK_ROWS,
    clamped: clampedLat !== lat,
  };
}

/** Snaps a projected point to the centre of its grid cell. */
export function snapToCell(point: GridPoint): { x: number; y: number } {
  return {
    x: Math.min(LAND_MASK_COLS - 0.5, Math.max(0.5, Math.floor(point.x) + 0.5)),
    y: Math.min(LAND_MASK_ROWS - 0.5, Math.max(0.5, Math.floor(point.y) + 0.5)),
  };
}
