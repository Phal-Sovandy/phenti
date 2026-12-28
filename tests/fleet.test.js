import { describe, expect, it } from 'vitest';
import { FLEET } from '../src/data/boats.js';
import { Fleet } from '../src/lib/fleet.js';

const zoomedIn = { x: 900, y: 1000, scale: 3, fitScale: 0.7, width: 1200, height: 800 };
const sail = (fleet, view, seconds, check = () => {}) => {
  for (let i = 0; i < seconds * 20; i += 1) {
    fleet.update(0.05, view);
    check(fleet.boats);
  }
};

describe('Fleet', () => {
  it('shows boats only after zooming in', () => {
    const fleet = new Fleet(() => true);
    sail(fleet, { ...zoomedIn, scale: 0.7 }, 2);
    expect(fleet.boats).toHaveLength(0);
    sail(fleet, zoomedIn, 2);
    expect(fleet.boats.length).toBeGreaterThan(4);
    expect(fleet.boats.length).toBeLessThanOrEqual(FLEET.max);
    sail(fleet, { ...zoomedIn, scale: 0.7 }, 2);
    expect(fleet.boats).toHaveLength(0);
  });

  it('rarely lets boats touch each other', () => {
    const fleet = new Fleet(() => true);
    let pairs = 0;
    let touching = 0;
    sail(fleet, zoomedIn, 90, (boats) => {
      boats.forEach((a, i) =>
        boats.slice(i + 1).forEach((b) => {
          pairs += 1;
          if (Math.hypot(a.x - b.x, a.y - b.y) < (a.length + b.length) * 0.22) touching += 1;
        }),
      );
    });
    expect(touching / pairs).toBeLessThan(0.002);
  });

  it('sends ships only to the open sea', () => {
    const kinds = (isWater, view) => {
      const fleet = new Fleet(isWater);
      const seen = new Set();
      for (let i = 0; i < 40; i += 1) {
        fleet.boats = [];
        fleet.update(0.05, view);
        fleet.boats.forEach(({ kind }) => seen.add(kind));
      }
      return [...seen];
    };
    const ships = ['cargo', 'tanker', 'cruise'];
    expect(kinds(() => true, zoomedIn)).toEqual(expect.arrayContaining(ships));
    const strait = (x, y) => Math.abs(y - 1000) < 25;
    const lakeView = { ...zoomedIn, y: 600 };
    for (const found of [kinds(strait, zoomedIn), kinds((x, y) => y < 780, lakeView)]) {
      expect(found.length).toBeGreaterThan(0);
      expect(found.filter((kind) => ships.includes(kind))).toEqual([]);
    }
  });

  it('does not start boats under the clouds', () => {
    const fleet = new Fleet(() => true, () => true);
    sail(fleet, zoomedIn, 2);
    expect(fleet.boats).toHaveLength(0);
  });

  it('stays off dry land', () => {
    const fleet = new Fleet(() => false);
    sail(fleet, zoomedIn, 2);
    expect(fleet.boats).toHaveLength(0);
  });

  it('keeps sailing in a narrow, bending river without touching the banks', () => {
    const river = (x, y) => Math.abs(y - 1000 - Math.sin(x / 60) * 40) < 9;
    const fleet = new Fleet(river);
    let distance = 0;
    const last = new Map();
    sail(fleet, zoomedIn, 60, (boats) =>
      boats.forEach(({ id, x, y }) => {
        expect(river(x, y)).toBe(true);
        const before = last.get(id);
        if (before) distance += Math.hypot(x - before[0], y - before[1]);
        last.set(id, [x, y]);
      }),
    );
    expect(distance).toBeGreaterThan(200);
  });
});
