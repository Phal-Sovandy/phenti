import { DataTexture, LinearFilter, RepeatWrapping, RGFormat } from 'three';

const SIZE = 256;
const OCTAVES = [4, 8, 16, 32]; // cells across the picture; whole numbers make it repeat without a seam

const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function addOctave(values, cells, strength) {
  const grid = Float32Array.from({ length: cells * cells }, Math.random);
  for (let y = 0; y < SIZE; y += 1) {
    const gridY = (y / SIZE) * cells;
    const top = Math.floor(gridY);
    const down = smooth(gridY - top);
    const row = top * cells;
    const nextRow = ((top + 1) % cells) * cells;
    for (let x = 0; x < SIZE; x += 1) {
      const gridX = (x / SIZE) * cells;
      const left = Math.floor(gridX);
      const right = (left + 1) % cells;
      const across = smooth(gridX - left);
      const upper = grid[row + left] + (grid[row + right] - grid[row + left]) * across;
      const lower = grid[nextRow + left] + (grid[nextRow + right] - grid[nextRow + left]) * across;
      values[y * SIZE + x] += (upper + (lower - upper) * down) * strength;
    }
  }
}

/** Two different soft noise pictures (red and green) that repeat. Made once, so the shader stays fast. */
export function createSmokeNoise() {
  const data = new Uint8Array(SIZE * SIZE * 2);
  for (let channel = 0; channel < 2; channel += 1) {
    const values = new Float32Array(SIZE * SIZE);
    OCTAVES.forEach((cells, i) => addOctave(values, cells, 0.5 ** (i + 1) / 0.9375));
    values.forEach((value, i) => {
      data[i * 2 + channel] = Math.round(value * 255);
    });
  }
  const texture = new DataTexture(data, SIZE, SIZE, RGFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
