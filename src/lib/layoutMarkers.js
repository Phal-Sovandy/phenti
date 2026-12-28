import { clamp } from './utils.js';

const LABEL_HEIGHT = 20;
const MAX_ROUNDS = 90;

const DOT_GAP = 8; // from the middle of a dot to a pin or name
const DOT_SPACING = 14; // between the middles of two dots
const DOT_MAX_SHIFT = 60;
const PLACE_RAIL_HEIGHT = 86; // the photo cards along the bottom
const DOT_DIRECTIONS = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);

const MINOR_FROM_ZOOM = 1.7; // 1 is the whole country
const MINOR_FROM_ZOOM_PHONE = 2.4;

/** Minor places are only dots until the map is zoomed in, or the visitor chooses them or their category. */
export function isDot(place, view, category, selectedId) {
  return Boolean(place.minor && place.id !== selectedId && category === 'all' && !isZoomedIn(view));
}

const isZoomedIn = (view) => view.scale / view.fitScale >= (view.isPhone ? MINOR_FROM_ZOOM_PHONE : MINOR_FROM_ZOOM);

/** On a phone that shows the whole country, minor places get a small pin so that they fit. */
export function isCompact(place, view, selectedId) {
  return Boolean(view.isPhone && place.minor && place.id !== selectedId && !isZoomedIn(view));
}

/** Width of a temple model on the screen. It grows more slowly than the map. */
export function modelSizeFor(view) {
  return clamp((view.isPhone ? 60 : 112) * (view.scale / view.fitScale) ** 0.34, 52, 210);
}

/**
 * Finds a spot for every marker and its name.
 * Markers that would overlap push each other away, and a name is hidden when it has no room.
 *
 * @returns {{ id, x, y, anchorX, anchorY, compact, box, labelBox, label: 'right'|'left'|'below'|'above'|'hidden' }[]}
 */
export function layoutMarkers(places, view, labelWidths, selectedId = null) {
  const modelSize = modelSizeFor(view);
  const markers = places.map((place) => createMarker(place, view, modelSize, isCompact(place, view, selectedId)));
  separate(markers, view.isPhone);

  const taken = markers.map(boxOf);
  if (view.isPhone && !view.panelOpen) taken.push(zoomButtonsBox(view));
  return markers.map((marker, index) => {
    const { id, x, y, anchorX, anchorY, compact } = marker;
    return { id, x, y, anchorX, anchorY, compact, box: taken[index], ...placeLabel(marker, labelWidths[id] ?? 0, taken, view) };
  });
}

/**
 * Puts a dot on each place, or in the nearest free spot when a pin, a name or another dot covers it.
 *
 * @param markers what layoutMarkers() returned
 * @returns {{ id, x, y }[]}
 */
export function layoutDots(places, view, markers) {
  const boxes = markers.flatMap(({ box, labelBox }) => (labelBox ? [box, labelBox] : [box]));
  const dots = [];
  const isFree = (x, y) =>
    !boxes.some((b) => x > b[0] - DOT_GAP && x < b[2] + DOT_GAP && y > b[1] - DOT_GAP && y < b[3] + DOT_GAP) &&
    !dots.some((dot) => Math.hypot(dot.x - x, dot.y - y) < DOT_SPACING);

  for (const { id, map } of places) {
    const [x, y] = view.toScreen(...map);
    const lowest = Math.max(y, view.height - PLACE_RAIL_HEIGHT); // never push a dot under the list
    dots.push({ id, ...nearestFree(x, y, (spotX, spotY) => spotY <= lowest && isFree(spotX, spotY)) });
  }
  return dots;
}

function nearestFree(x, y, isFree) {
  if (isFree(x, y)) return { x, y };
  for (let shift = 3; shift <= DOT_MAX_SHIFT; shift += 3) {
    for (const [dx, dy] of DOT_DIRECTIONS) {
      const spot = { x: x + dx * shift, y: y + dy * shift };
      if (isFree(spot.x, spot.y)) return spot;
    }
  }
  return { x, y };
}

function createMarker(place, view, modelSize, compact) {
  const [anchorX, anchorY] = view.toScreen(...place.map);
  const [nudgeX, nudgeY] = place.nudge ?? [0, 0];
  const size = place.hasModel
    ? { halfWidth: modelSize * 0.36, above: modelSize * 0.27, below: modelSize * 0.27 }
    : { ...pinSize(view, compact), below: 0 };
  return { id: place.id, hasModel: place.hasModel, compact, anchorX, anchorY, x: anchorX + nudgeX, y: anchorY + nudgeY, ...size };
}

function pinSize(view, compact) {
  if (compact) return { halfWidth: 11, above: 28 };
  return view.isPhone ? { halfWidth: 15, above: 38 } : { halfWidth: 19, above: 47 };
}

/** The corner that ZoomControls covers on a phone, where names would be hidden. */
const zoomButtonsBox = ({ width, height }) => [width - 64, height - 333, width, height - 90];

const boxOf = (m) => [m.x - m.halfWidth, m.y - m.above, m.x + m.halfWidth, m.y + m.below];
const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

function separate(markers, isPhone) {
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    let moved = false;
    for (let i = 0; i < markers.length; i += 1) {
      for (let j = i + 1; j < markers.length; j += 1) {
        moved = pushApart(markers[i], markers[j], isPhone) || moved;
      }
    }
    if (!moved) return;
  }
}

function pushApart(a, b, isPhone) {
  const middle = (m) => m.y + (m.below - m.above) / 2;
  const dx = b.x - a.x;
  const dy = middle(b) - middle(a);
  const gap = a.hasModel || b.hasModel ? (isPhone ? 5 : 12) : 2;
  const overlapX = a.halfWidth + b.halfWidth + 3 - Math.abs(dx);
  const overlapY = (a.above + a.below + b.above + b.below) / 2 + gap - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return false;

  if (overlapX < overlapY * 1.25) {
    const push = overlapX * 0.275 * (dx < 0 ? -1 : 1);
    a.x -= push;
    b.x += push;
  } else {
    const push = overlapY * 0.275 * (dy < 0 ? -1 : 1);
    a.y -= push;
    b.y += push;
  }
  return true;
}

function placeLabel(marker, width, taken, view) {
  const { x, y, halfWidth, above, below, hasModel } = marker;
  const top = hasModel ? y - 10 : y - above + 4;
  const boxes = {
    right: [x + halfWidth + 2, top, x + halfWidth + 6 + width, top + LABEL_HEIGHT],
    left: [x - halfWidth - 6 - width, top, x - halfWidth - 2, top + LABEL_HEIGHT],
    below: [x - width / 2 - 2, y + below + 1, x + width / 2 + 2, y + below + LABEL_HEIGHT],
    above: [x - width / 2 - 2, y - above - LABEL_HEIGHT, x + width / 2 + 2, y - above - 1],
  };
  const order = hasModel ? ['below', 'right', 'left'] : ['right', 'left', 'below', 'above'];
  const side = order.find((key) => {
    const box = boxes[key];
    return box[0] > 4 && box[2] < view.width - 4 && !taken.some((other) => overlaps(box, other));
  });
  if (!side) return { label: 'hidden' };
  taken.push(boxes[side]);
  return { label: side, labelBox: boxes[side] };
}
