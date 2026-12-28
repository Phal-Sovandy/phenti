import { describe, expect, it } from 'vitest';
import { PLACES } from '../src/data/places.js';
import { isDot, layoutDots, layoutMarkers, modelSizeFor } from '../src/lib/layoutMarkers.js';
import { MapView } from '../src/lib/mapView.js';

function viewOf(width, height) {
  const view = new MapView();
  view.resize(width, height);
  return view;
}

describe('layoutMarkers', () => {
  it.each([[1440, 900], [1024, 768]])('keeps temple models apart on a %i x %i screen', (width, height) => {
    const view = viewOf(width, height);
    const size = modelSizeFor(view);
    const models = PLACES.filter(({ hasModel }) => hasModel);
    const markers = layoutMarkers(models, view, {});
    for (const a of markers) {
      for (const b of markers) {
        if (a.id >= b.id) continue;
        const clear = Math.abs(a.x - b.x) > size * 0.7 || Math.abs(a.y - b.y) > size * 0.52;
        expect(clear, `${a.id} and ${b.id}`).toBe(true);
      }
    }
  });

  it.each(['temple', 'nature', 'coast', 'town'])('keeps %s pins close to their places on a phone', (category) => {
    const view = viewOf(390, 844);
    const places = PLACES.filter((place) => place.category === category);
    const markers = layoutMarkers(places, view, {});
    for (const { id, compact, x, y, anchorX, anchorY } of markers) {
      expect(compact, id).toBe(Boolean(places.find((place) => place.id === id).minor));
      if (compact) expect(Math.hypot(x - anchorX, y - anchorY), id).toBeLessThan(45);
    }
  });

  it('gives the chosen place a full-size pin on a phone', () => {
    const place = PLACES.find(({ minor }) => minor);
    const [marker] = layoutMarkers([place], viewOf(390, 844), {}, place.id);
    expect(marker.compact).toBe(false);
  });

  it('leaves a lonely marker where it belongs', () => {
    const view = viewOf(1440, 900);
    const kep = PLACES.find(({ id }) => id === 'kep');
    const [marker] = layoutMarkers([kep], view, { kep: 30 });
    expect([marker.x, marker.y]).toEqual(view.toScreen(...kep.map));
    expect(marker.label).toBe('right');
  });
});

describe('layoutDots', () => {
  it.each([[1440, 900], [390, 844]])('keeps every dot clear and near its place on a %i x %i screen', (width, height) => {
    const view = viewOf(width, height);
    const widths = Object.fromEntries(PLACES.map(({ id, name }) => [id, name.length * 7.5]));
    const markers = layoutMarkers(PLACES.filter(({ minor }) => !minor), view, widths);
    const dots = layoutDots(PLACES.filter(({ minor }) => minor), view, markers);
    const boxes = markers.flatMap(({ box, labelBox }) => (labelBox ? [box, labelBox] : [box]));
    for (const { id, x, y } of dots) {
      const [realX, realY] = view.toScreen(...PLACES.find((place) => place.id === id).map);
      expect(Math.hypot(x - realX, y - realY), id).toBeLessThan(60);
      expect(boxes.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]), id).toBe(false);
      expect(dots.every((dot) => dot.id === id || Math.hypot(dot.x - x, dot.y - y) >= 13.9), id).toBe(true);
    }
  });
});

describe('isDot', () => {
  const view = viewOf(1440, 900);
  const minor = { id: 'small-place', category: 'nature', minor: true };

  it('shows minor places as dots until the map is zoomed in', () => {
    expect(isDot({ ...minor, minor: undefined }, view, 'all', null)).toBe(false);
    expect(isDot(minor, view, 'all', null)).toBe(true);
    view.zoomAt(2);
    expect(isDot(minor, view, 'all', null)).toBe(false);
    view.zoomAt(0.5);
  });

  it('gives them a pin when they or their category are chosen', () => {
    expect(isDot(minor, view, 'nature', null)).toBe(false);
    expect(isDot(minor, view, 'all', 'small-place')).toBe(false);
  });
});

describe('MapView', () => {
  it('starts at the place when the page opens from a shared link', () => {
    const view = new MapView();
    const kep = PLACES.find(({ id }) => id === 'kep');
    view.panelOpen = true;
    view.focusOn(kep.map);
    view.resize(1440, 900);
    expect(view.scale).toBeGreaterThan(view.fitScale * 2);
    const [x] = view.toScreen(...kep.map);
    expect(x).toBeCloseTo((16 + 1440 - 440 - 16) / 2);
  });

  it('does not zoom out further than the whole country', () => {
    const view = viewOf(1440, 900);
    view.zoomAt(3);
    view.zoomAt(0.01);
    expect(view.scale).toBeCloseTo(view.fitScale);
  });

  it('keeps the point under the pointer still while zooming', () => {
    const view = viewOf(1000, 800);
    const before = [view.x + (300 - 500) / view.scale, view.y + (250 - 400) / view.scale];
    view.zoomAt(2, 300, 250);
    const [x, y] = view.toScreen(...before);
    expect(x).toBeCloseTo(300);
    expect(y).toBeCloseTo(250);
  });
});
