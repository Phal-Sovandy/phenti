import { MAP_HEIGHT, MAP_WIDTH } from './constants.js';
import { assetUrl } from './utils.js';

const BLUER_THAN_RED = 50; // of 255: only water is this blue, as in grade.glsl

let water = null; // one byte for each map unit

function load() {
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = MAP_WIDTH;
    canvas.height = MAP_HEIGHT;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0, MAP_WIDTH, MAP_HEIGHT);
    const { data } = context.getImageData(0, 0, MAP_WIDTH, MAP_HEIGHT);
    water = new Uint8Array(MAP_WIDTH * MAP_HEIGHT);
    for (let i = 0; i < water.length; i += 1) {
      water[i] = data[i * 4 + 2] - data[i * 4] > BLUER_THAN_RED ? 1 : 0;
    }
  };
  image.src = assetUrl('map/0.webp');
}

if (typeof Image === 'function') load();

/** Whether this map point is sea, lake or river, read from the colours of the land picture. */
export function isWater(x, y) {
  if (!water || x < 0 || y < 0 || x >= MAP_WIDTH || y >= MAP_HEIGHT) return false;
  return water[Math.floor(y) * MAP_WIDTH + Math.floor(x)] === 1;
}
