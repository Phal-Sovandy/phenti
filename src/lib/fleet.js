import { BOATS, FLEET } from '../data/boats.js';
import { clamp, pickRandom, randomBetween } from './utils.js';

const TWO_PI = Math.PI * 2;
const SEA_BELOW_Y = 790; // map units; the great lake is north of this, the coast south of it
const OPEN_SEA_RADIUS = 34; // map units of free water around a ship when it appears
const TRIES_PER_FRAME = 10;
const RIVER_SIZE = 0.62; // boats are smaller where the water is narrow
const TURNS = [0, 0.18, -0.18, 0.35, -0.35, 0.7, -0.7, 1.15, -1.15, 1.7, -1.7, 2.4, -2.4, Math.PI];
let nextId = 1;

/** Boats grow more slowly than the land when zooming in. */
export function boatLength(boat, view) {
  const zoom = Math.max(1, view.scale / view.fitScale / FLEET.showFrom);
  return (boat.spec.size * (boat.onRiver ? RIVER_SIZE : 1) * zoom ** 0.55) / view.scale;
}

/**
 * Keeps boats on the water that is on the screen. Like FlightDirector, it knows nothing about
 * React or Three.js: call update() on every frame, then read the boats.
 */
export class Fleet {
  boats = [];

  /** Both take a map point (x, y). Boats may sail under the clouds but never start there. */
  constructor(isWater, isCloudy = () => false) {
    this.isWater = isWater;
    this.isCloudy = isCloudy;
  }

  /** @returns true when a boat came or went */
  update(seconds, view) {
    const before = this.boats;
    const showing = view.scale / view.fitScale >= FLEET.showFrom;
    this.boats.forEach((boat) => {
      const stays = showing && !boat.leaving;
      boat.presence = clamp(boat.presence + (stays ? seconds : -seconds) / 0.7, 0, 1);
      boat.length = boatLength(boat, view);
      this.#sail(boat, seconds, boat.length);
    });
    this.boats = this.boats.filter((boat) => boat.presence > 0 && isNear(boat, view));
    if (showing) this.#launch(view);
    return this.boats.length !== before.length || this.boats.some((boat, i) => boat !== before[i]);
  }

  #launch(view) {
    for (let i = 0; i < TRIES_PER_FRAME && this.boats.length < FLEET.max; i += 1) {
      const x = view.x + (randomBetween(-0.55, 0.55) * view.width) / view.scale;
      const y = view.y + (randomBetween(-0.55, 0.55) * view.height) / view.scale;
      const spacing = FLEET.spacing / view.scale;
      if (this.#isOpen(x, y, 2) && !this.isCloudy(x, y) && this.boats.every((boat) => Math.hypot(boat.x - x, boat.y - y) > spacing + boat.length / 2)) {
        this.boats = [...this.boats, this.#createBoat(x, y, view)];
      }
    }
  }

  #createBoat(x, y, view) {
    const waters = this.#kindOfWater(x, y);
    const kind = pickRandom(Object.keys(BOATS).filter((name) => BOATS[name].waters.includes(waters)));
    const spec = BOATS[kind];
    const boat = {
      id: nextId,
      kind,
      spec,
      onRiver: waters === 'river',
      x,
      y,
      heading: 0, // radians on the map: 0 is east, clockwise
      pace: randomBetween(...spec.speed), // boat lengths a second
      going: 0.5, // 0: stopped, 1: full speed
      turning: 0,
      presence: 0.01, // grows to 1 when it appears
      age: randomBetween(0, 20),
      phase: randomBetween(0, TWO_PI),
    };
    nextId += 1;
    // Point it along the longest stretch of water, so river boats follow the river.
    const length = boatLength(boat, view);
    boat.length = length;
    const start = randomBetween(0, TWO_PI);
    const headings = Array.from({ length: 16 }, (_, i) => start + (i / 16) * TWO_PI);
    const reach = headings.map((heading) => this.#clearWater(boat, heading, length));
    boat.heading = headings[reach.indexOf(Math.max(...reach))];
    return boat;
  }

  #kindOfWater(x, y) {
    if (!this.#isOpen(x, y, 14)) return 'river';
    if (y <= SEA_BELOW_Y) return 'lake';
    return this.#isOpen(x, y, OPEN_SEA_RADIUS) ? 'openSea' : 'sea';
  }

  /** Whether there is only water within this distance. */
  #isOpen(x, y, radius) {
    if (!this.isWater(x, y)) return false;
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * TWO_PI;
      if (!this.isWater(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)) return false;
    }
    return true;
  }

  /** Free water ahead, from 0 to 6 half boat lengths. Other boats are in the way too. */
  #clearWater({ x, y }, heading, length, others = []) {
    const cos = Math.cos(heading);
    const sin = Math.sin(heading);
    const side = length * 0.12;
    for (let step = 1; step <= 6; step += 1) {
      const ahead = step * length * 0.5;
      const px = x + cos * ahead;
      const py = y + sin * ahead;
      if (
        !this.isWater(px, py) ||
        !this.isWater(px - sin * side, py + cos * side) ||
        !this.isWater(px + sin * side, py - cos * side) ||
        others.some((other) => Math.hypot(other.x - px, other.y - py) < (length + other.length) * 0.4)
      ) {
        return step - 1;
      }
    }
    return 6;
  }

  #sail(boat, seconds, length) {
    boat.age += seconds;
    const wander = Math.sin(boat.age * 0.23 + boat.phase) * 0.1;

    const others = this.boats.filter(
      (other) => other !== boat && Math.hypot(other.x - boat.x, other.y - boat.y) < length * 3.5 + other.length,
    );

    // The smallest turn with enough free water; otherwise the turn with the most.
    let best = 0;
    let bestReach = -1;
    for (const turn of TURNS) {
      const reach = this.#clearWater(boat, boat.heading + turn, length, others);
      if (reach > bestReach) {
        best = turn;
        bestReach = reach;
      }
      if (reach >= (boat.onRiver ? 4 : 5)) break;
    }
    const ahead = this.#clearWater(boat, boat.heading, length, others);
    const wanted = (clamp(best * 1.6, -1, 1) + (best ? 0 : wander)) * (boat.spec.agility ?? 1);
    boat.turning += (wanted - boat.turning) * Math.min(1, seconds * 2.5);
    boat.heading += boat.turning * seconds;
    boat.going += (clamp(ahead / 2, 0.12, 1) - boat.going) * Math.min(1, seconds * 1.5);

    const distance = boat.pace * boat.going * length * seconds;
    const x = boat.x + Math.cos(boat.heading) * distance;
    const y = boat.y + Math.sin(boat.heading) * distance;
    if (this.isWater(x, y)) {
      boat.x = x;
      boat.y = y;
    }
    if (bestReach === 0 && !others.length) boat.leaving = true; // stuck, for example after zooming out in a narrow river
  }
}

function isNear(boat, view) {
  return (
    Math.abs(boat.x - view.x) < (view.width * 0.75) / view.scale &&
    Math.abs(boat.y - view.y) < (view.height * 0.75) / view.scale
  );
}
