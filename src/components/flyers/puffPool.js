import { BufferAttribute, BufferGeometry } from 'three';
import { randomBetween } from '../../lib/utils.js';

const MAX_PARTICLES = 320; // the oldest are used again
const PER_PUFF = 15;

/** Everything about a particle is written once; the shader moves it from then on. */
export const puffGeometry = new BufferGeometry();
puffGeometry.setAttribute('position', new BufferAttribute(new Float32Array(MAX_PARTICLES * 3), 3)); // map x, y and noise seed
puffGeometry.setAttribute('velocity', new BufferAttribute(new Float32Array(MAX_PARTICLES * 2), 2)); // map units a second
puffGeometry.setAttribute('life', new BufferAttribute(new Float32Array(MAX_PARTICLES * 3).fill(-1), 3)); // start, seconds, size

export const puffTime = { value: 0 };
let next = 0;

/** A burst of cloud. x, y, size and speed are in map units. */
export function addPuff({ x, y, heading, speed, size }) {
  const { position, velocity, life } = puffGeometry.attributes;
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  for (let i = 0; i < PER_PUFF; i += 1) {
    // Most burst out at once; the rest are dragged along behind the flyer.
    const delay = i < PER_PUFF * 0.6 ? 0 : randomBetween(0.05, 0.6);
    const angle = randomBetween(0, Math.PI * 2);
    const push = size * randomBetween(0.15, 0.6);
    const away = size * randomBetween(0, 0.28);
    position.setXYZ(
      next,
      x + cos * speed * delay + Math.cos(angle) * away,
      y + sin * speed * delay + Math.sin(angle) * away,
      Math.random(),
    );
    velocity.setXY(next, Math.cos(angle) * push + cos * speed * 0.3, Math.sin(angle) * push + sin * speed * 0.3);
    life.setXYZ(next, puffTime.value + delay, randomBetween(1.3, 2.6), size * randomBetween(0.45, 0.95));
    next = (next + 1) % MAX_PARTICLES;
  }
  position.needsUpdate = true;
  velocity.needsUpdate = true;
  life.needsUpdate = true;
}
