import { describe, expect, it } from 'vitest';
import { BIRDS, TRAFFIC } from '../src/data/flyers.js';
import { FlightDirector, groupCount } from '../src/lib/flightDirector.js';

const view = { x: 900, y: 760, scale: 0.6, width: 1200, height: 800 };

describe('FlightDirector', () => {
  it('never has too many flights, and lets them all leave', () => {
    const director = new FlightDirector();
    let started = 0;
    for (let i = 0; i < 20 * 60 * 10; i += 1) {
      const last = director.flights.at(-1)?.id;
      director.update(0.05, view);
      if (director.flights.length && director.flights.at(-1).id !== last) started += 1;
      expect(director.flights.length).toBeLessThanOrEqual(TRAFFIC.max);
      expect(director.flights.every(({ age }) => age < 200)).toBe(true);
    }
    expect(started).toBeGreaterThan(20);
  });

  it('shows planes and big birds one at a time, with long pauses', () => {
    const director = new FlightDirector();
    const isBig = ({ kind, spec }) => kind === 'aircraft' || Boolean(spec.big);
    const seen = new Set();
    for (let i = 0; i < 20 * 60 * 20; i += 1) {
      director.update(0.05, view);
      const big = director.flights.filter(isBig);
      expect(big.length).toBeLessThanOrEqual(TRAFFIC.big.max);
      big.forEach(({ id }) => seen.add(id));
    }
    const perMinute = seen.size / 20;
    expect(perMinute).toBeGreaterThan(0.5);
    expect(perMinute).toBeLessThan(60 / TRAFFIC.big.wait[0]);
  });

  it('has low flyers in the air from the first moment', () => {
    const director = new FlightDirector();
    expect(director.update(0.05, view)).toBe(true);
    expect(director.flights).toHaveLength(2);
    expect(director.flights.some(({ spec }) => spec.aboveClouds)).toBe(false);
  });

  const bodies = ({ members, ...flight }) => members ?? [flight];
  const watch = (isCloudy) => {
    const director = new FlightDirector();
    const seen = { low: 0, high: 0, jetsBelow: 0 };
    for (let i = 0; i < 20 * 60 * 10; i += 1) {
      director.update(0.05, view, isCloudy);
      director.flights.forEach((flight) =>
        bodies(flight).forEach(({ height }) => {
          expect(height).toBeGreaterThanOrEqual(0);
          expect(height).toBeLessThanOrEqual(1);
          if (flight.spec.aboveClouds) seen.jetsBelow += height < 1;
          else if (height === 0) seen.low += 1;
          else if (height === 1) seen.high += 1;
        }),
      );
    }
    return seen;
  };

  it('sends small planes and birds up through the clouds and back, but not jets', () => {
    const seen = watch(() => true);
    expect(seen.low).toBeGreaterThan(100);
    expect(seen.high).toBeGreaterThan(100);
    expect(seen.jetsBelow).toBe(0);
  });

  it('keeps them low where there is no cloud to break through', () => {
    expect(watch(() => false).high).toBe(0);
  });
});

describe('groupCount', () => {
  it.each(Object.entries(BIRDS))('%s often comes alone', (_, spec) => {
    expect(spec.company.reduce((sum, chance) => sum + chance)).toBeCloseTo(1);
    const counts = Array.from({ length: 2000 }, () => groupCount(spec));
    const alone = counts.filter((count) => count === 1).length / counts.length;
    expect(alone).toBeGreaterThan(spec.company[0] - 0.06);
    expect(Math.max(...counts)).toBeLessThanOrEqual(Math.max(2, spec.groupSize[1]));
  });
});
