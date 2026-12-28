import tileData from '../data/tiles.json';
import { MAP_HEIGHT, MAP_WIDTH } from './constants.js';
import { clamp } from './utils.js';

const LEVELS = tileData.levels.map((level) => ({ ...level, available: new Set(level.tiles) }));

/** The sharp map pieces needed for what is on the screen now. */
export function visibleTiles(view, pixelRatio) {
  const tiles = [];
  for (const { level, grid, minScale, available } of LEVELS) {
    if (view.scale * pixelRatio < minScale) break;
    const width = MAP_WIDTH / grid;
    const height = MAP_HEIGHT / grid;
    const halfX = view.width / 2 / view.scale;
    const halfY = view.height / 2 / view.scale;
    const index = (value, size) => clamp(Math.floor(value / size), 0, grid - 1);

    for (let column = index(view.x - halfX, width); column <= index(view.x + halfX, width); column += 1) {
      for (let row = index(view.y - halfY, height); row <= index(view.y + halfY, height); row += 1) {
        const name = `${column}-${row}`;
        if (available.has(name)) {
          tiles.push({ key: `${level}-${name}`, level, x: (column + 0.5) * width, y: (row + 0.5) * height, width, height });
        }
      }
    }
  }
  return tiles;
}
