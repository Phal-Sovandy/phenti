import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../src/data/categories.js';
import { AIRCRAFT, BIRDS } from '../src/data/flyers.js';
import { PLACES } from '../src/data/places.js';
import { ILLUSTRATIONS } from '../src/lib/illustrations.js';
import { projectToMap } from '../src/lib/projection.js';

describe('places', () => {
  it('have unique ids', () => {
    expect(new Set(PLACES.map(({ id }) => id)).size).toBe(PLACES.length);
  });

  it.each(PLACES.map((place) => [place.id, place]))('%s is complete', (_, place) => {
    expect(CATEGORIES).toHaveProperty(place.category);
    expect(ILLUSTRATIONS).toHaveProperty(place.illustration);
    expect(place.photos.length > 0 || place.showIllustration).toBe(true);
    if (place.hasModel) expect(existsSync(`public/monuments/${place.id}.webp`)).toBe(true);
  });

  it.each(PLACES.map((place) => [place.id, place]))('%s is drawn where its coordinates say', (_, place) => {
    const [x, y] = projectToMap(...place.coordinates);
    expect(Math.abs(x - place.map[0])).toBeLessThan(2);
    // High ground is drawn further up, never further down.
    expect(y - place.map[1]).toBeGreaterThan(-2);
    expect(y - place.map[1]).toBeLessThan(60);
  });
});

describe('flyers', () => {
  it('have a model file', () => {
    for (const { model } of [...Object.values(AIRCRAFT), ...Object.values(BIRDS)]) {
      expect(existsSync(`public/models/${model}.glb`)).toBe(true);
    }
  });
});
