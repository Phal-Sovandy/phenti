const WORLD = 65536; // Web Mercator pixels at zoom level 8
const ORIGIN = { x: 51172, y: 29911 };
const UNITS_PER_PIXEL = 2048 / 1402;
const CROP = { x: 135, y: 45 };

/**
 * Turns longitude and latitude into map units, at ground level.
 * High places sit a little further up on the picture: take away about 1 unit for every
 * 30 m of height near the ground, then adjust by eye.
 */
export function projectToMap(longitude, latitude) {
  const mercatorY = Math.asinh(Math.tan((latitude * Math.PI) / 180));
  const x = ((longitude + 180) / 360) * WORLD;
  const y = ((1 - mercatorY / Math.PI) / 2) * WORLD;
  return [
    (x - ORIGIN.x) * UNITS_PER_PIXEL - CROP.x,
    (y - ORIGIN.y) * UNITS_PER_PIXEL - CROP.y,
  ];
}
