import { MAP_HEIGHT, MAP_WIDTH } from './constants.js';
import { assetUrl, clamp } from './utils.js';

const COLUMNS = 225;
const ROWS = 195;
const THICK = 58; // cloudShape.glsl: from here the clouds have almost no holes

let pixels = null;

function load() {
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = COLUMNS;
    canvas.height = ROWS;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0, COLUMNS, ROWS);
    pixels = context.getImageData(0, 0, COLUMNS, ROWS).data;
  };
  image.src = assetUrl('map/cloud-mask.png');
}

if (typeof Image === 'function') load();

/** Whether thick cloud covers this map point. The same rule as distanceOutside() in cloudShape.glsl. */
export function isCloudy(x, y) {
  if (!pixels) return false;
  if (x < 0 || y < 0 || x > MAP_WIDTH || y > MAP_HEIGHT) return true;
  const column = clamp(Math.floor((x / MAP_WIDTH) * COLUMNS), 0, COLUMNS - 1);
  const row = clamp(Math.floor((y / MAP_HEIGHT) * ROWS), 0, ROWS - 1);
  return (pixels[(row * COLUMNS + column) * 4] / 255) * 160 - 40 > THICK;
}
