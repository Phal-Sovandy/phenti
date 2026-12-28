import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Boats are 1 unit long: bow along +x, up along +y, and the water at y = 0.

function paint(geometry, color) {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.deleteAttribute('uv');
  const { r, g, b } = new Color(color);
  const colors = new Float32Array(flat.attributes.position.count * 3);
  for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
  flat.setAttribute('color', new BufferAttribute(colors, 3));
  flat.computeVertexNormals();
  return flat;
}

function box([length, height, width], [x, y, z], color) {
  return paint(new BoxGeometry(length, height, width).translate(x, y, z), color);
}

/** A rounded roof over the length of the boat, like woven matting. */
function arch(length, radius, x, y, color) {
  const roof = new CylinderGeometry(radius, radius, length, 10, 1, true, 0, Math.PI);
  return paint(roof.rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(x, y, 0), color);
}

/**
 * width and height are for the middle; bow is how far the front rises; stern is its share of the width;
 * shoulder is where the hull starts to narrow towards the bow (0: stern, 1: bow).
 */
function hull({ width, height, bow, stern, shoulder = 0.45, color, trim, deck }) {
  const STEPS = 12;
  const ribs = Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS; // 0: stern, 1: bow
    const taper = t < shoulder ? stern + (1 - stern) * Math.sin((t / shoulder) * (Math.PI / 2)) : Math.cos(((t - shoulder) / (1 - shoulder)) * (Math.PI / 2)) ** 0.75;
    return { x: t - 0.5, half: Math.max(0.004, (width / 2) * taper), top: height + bow * Math.max(0, t - 0.5) ** 2 * 4 + bow * 0.25 * Math.max(0, 0.25 - t) };
  });
  const strip = (from, to) => {
    const points = [];
    for (let i = 0; i < STEPS; i += 1) {
      const [a, b, c, d] = [from(ribs[i]), from(ribs[i + 1]), to(ribs[i]), to(ribs[i + 1])];
      points.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
    return geometry;
  };
  const parts = [paint(strip((r) => [r.x, r.top - 0.03, -r.half * 0.86], (r) => [r.x, r.top - 0.03, r.half * 0.86]), deck)];
  for (const side of [1, -1]) {
    parts.push(paint(strip((r) => [r.x, r.top * 0.72, side * r.half * 0.97], (r) => [r.x, -0.02, side * r.half * 0.7]), color));
    parts.push(paint(strip((r) => [r.x, r.top, side * r.half], (r) => [r.x, r.top * 0.72, side * r.half * 0.97]), trim));
    parts.push(paint(strip((r) => [r.x, r.top, side * r.half], (r) => [r.x, r.top - 0.03, side * r.half * 0.84]), trim));
  }
  const back = ribs[0];
  parts.push(box([0.012, back.top, back.half * 1.8], [-0.5, back.top / 2, 0], color));
  return parts;
}

export const HULL_WIDTH = {
  fishing: 0.32, ferry: 0.28, longtail: 0.17, houseboat: 0.3, cargo: 0.17, tanker: 0.18, cruise: 0.15,
};

const CONTAINERS = ['#d8483a', '#2f7fb8', '#e2a93c', '#3d9a6a', '#e9e6dc', '#8a4b9c', '#e87a35'];

/** Stacks of containers in rows across the deck, with uneven heights. */
function containers() {
  const boxes = [];
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const pick = row * 5 + column * 3 + ((row * column) % 4);
      const height = 0.028 * (2 + (pick % 3));
      const x = -0.2 + row * 0.075;
      const z = (column - 1.5) * (row > 6 ? 0.028 : 0.036);
      boxes.push(box([0.069, height, row > 6 ? 0.026 : 0.034], [x, 0.055 + height / 2, z], CONTAINERS[pick % CONTAINERS.length]));
    }
  }
  return boxes;
}

const build = {
  cargo: () => [
    ...hull({ width: 0.17, height: 0.08, bow: 0.05, stern: 0.88, shoulder: 0.76, color: '#a83a32', trim: '#22384a', deck: '#7d8a90' }),
    ...containers(),
    box([0.07, 0.15, 0.14], [-0.33, 0.13, 0], '#f4f3ee'),
    box([0.012, 0.022, 0.15], [-0.293, 0.18, 0], '#27404f'),
    box([0.03, 0.012, 0.17], [-0.32, 0.211, 0], '#f4f3ee'),
    box([0.045, 0.13, 0.05], [-0.41, 0.12, 0], '#e2a93c'),
    box([0.046, 0.025, 0.052], [-0.41, 0.195, 0], '#27323a'),
  ],
  tanker: () => [
    ...hull({ width: 0.18, height: 0.07, bow: 0.05, stern: 0.88, shoulder: 0.78, color: '#8f2f2a', trim: '#1f2d38', deck: '#5f8f78' }),
    box([0.62, 0.016, 0.016], [0.06, 0.06, 0], '#e6e2d2'),
    box([0.62, 0.01, 0.008], [0.06, 0.056, 0.022], '#c9c3ae'),
    box([0.014, 0.018, 0.13], [0.06, 0.062, 0], '#e6e2d2'),
    ...[-0.14, -0.02, 0.14, 0.26].flatMap((x) => [0.045, -0.045].map((z) => box([0.03, 0.022, 0.03], [x, 0.05, z], '#d8c98a'))),
    box([0.09, 0.13, 0.14], [-0.34, 0.11, 0], '#f4f3ee'),
    box([0.012, 0.022, 0.146], [-0.292, 0.15, 0], '#27404f'),
    box([0.05, 0.1, 0.05], [-0.42, 0.11, 0], '#2f7fb8'),
  ],
  cruise: () => [
    ...hull({ width: 0.15, height: 0.075, bow: 0.05, stern: 0.9, shoulder: 0.7, color: '#fbfbf8', trim: '#1d4e86', deck: '#d2a873' }),
    box([0.7, 0.03, 0.13], [-0.07, 0.085, 0], '#ffffff'),
    box([0.69, 0.012, 0.134], [-0.07, 0.106, 0], '#35566c'),
    box([0.64, 0.03, 0.12], [-0.08, 0.127, 0], '#ffffff'),
    box([0.63, 0.012, 0.124], [-0.08, 0.148, 0], '#35566c'),
    box([0.58, 0.022, 0.11], [-0.09, 0.165, 0], '#f3efe4'),
    box([0.09, 0.006, 0.055], [0.05, 0.179, 0], '#36b6d4'),
    box([0.05, 0.006, 0.05], [-0.1, 0.179, 0], '#36b6d4'),
    box([0.05, 0.03, 0.115], [0.17, 0.19, 0], '#ffffff'),
    box([0.012, 0.016, 0.117], [0.198, 0.193, 0], '#27404f'),
    box([0.07, 0.075, 0.045], [-0.26, 0.21, 0], '#1d4e86'),
    box([0.072, 0.018, 0.047], [-0.26, 0.25, 0], '#e8483a'),
    ...[0.064, -0.064].flatMap((z) => [-0.3, -0.2, -0.1, 0, 0.1].map((x) => box([0.06, 0.014, 0.014], [x, 0.118, z], '#f2643d'))),
  ],
  fishing: () => [
    ...hull({ width: 0.32, height: 0.12, bow: 0.12, stern: 0.72, color: '#1f6fb0', trim: '#e8483a', deck: '#c89b62' }),
    box([0.24, 0.13, 0.19], [-0.2, 0.16, 0], '#f3efe2'),
    box([0.012, 0.05, 0.15], [-0.077, 0.185, 0], '#2b4654'),
    box([0.31, 0.02, 0.25], [-0.19, 0.235, 0], '#2f9e78'),
    box([0.014, 0.34, 0.014], [0.08, 0.26, 0], '#7a5230'),
    box([0.3, 0.01, 0.01], [0.09, 0.36, 0], '#7a5230'),
    box([0.1, 0.05, 0.1], [0.2, 0.12, 0], '#e2b13c'),
  ],
  ferry: () => [
    ...hull({ width: 0.28, height: 0.1, bow: 0.05, stern: 0.88, color: '#f7f8f6', trim: '#1c5fa8', deck: '#dfe5e6' }),
    box([0.52, 0.09, 0.2], [-0.08, 0.13, 0], '#ffffff'),
    box([0.46, 0.036, 0.206], [-0.07, 0.14, 0], '#27465c'),
    box([0.56, 0.018, 0.23], [-0.1, 0.184, 0], '#f2643d'),
    box([0.09, 0.05, 0.12], [0.06, 0.215, 0], '#ffffff'),
    box([0.05, 0.07, 0.05], [-0.49, 0.09, 0.05], '#333c42'),
    box([0.05, 0.07, 0.05], [-0.49, 0.09, -0.05], '#333c42'),
  ],
  longtail: () => [
    ...hull({ width: 0.17, height: 0.06, bow: 0.13, stern: 0.55, color: '#7c4a26', trim: '#d9a441', deck: '#a8743f' }),
    box([0.36, 0.012, 0.17], [-0.06, 0.18, 0], '#d8483a'),
    ...[-0.22, 0.1].flatMap((x) => [0.062, -0.062].map((z) => box([0.008, 0.13, 0.008], [x, 0.115, z], '#5c3a1e'))),
    box([0.07, 0.05, 0.05], [-0.42, 0.095, 0], '#3b4247'),
    box([0.26, 0.01, 0.01], [-0.58, 0.05, 0], '#59636a'),
  ],
  houseboat: () => [
    ...hull({ width: 0.3, height: 0.08, bow: 0.08, stern: 0.7, color: '#5f7f56', trim: '#e9d9a8', deck: '#a8743f' }),
    arch(0.5, 0.115, -0.08, 0.075, '#c9a45c'),
    box([0.12, 0.012, 0.19], [0.23, 0.17, 0], '#3f8fc0'),
    ...[0.08, -0.08].map((z) => box([0.008, 0.1, 0.008], [0.28, 0.12, z], '#5c3a1e')),
  ],
};

export const boatGeometries = Object.fromEntries(
  Object.entries(build).map(([kind, parts]) => [kind, mergeGeometries(parts())]),
);
