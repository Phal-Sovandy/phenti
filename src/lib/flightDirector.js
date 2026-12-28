import { AIRCRAFT, BIRDS, DIVES, TRAFFIC } from '../data/flyers.js';
import { clamp, pickRandom, randomBetween } from './utils.js';

const TWO_PI = Math.PI * 2;
let nextId = 1;
const isBig = ({ kind, spec }) => kind === 'aircraft' || Boolean(spec.big);

/**
 * Decides who flies, when and where. It knows nothing about React or Three.js:
 * call update() on every frame, then read the flights.
 */
export class FlightDirector {
  flights = [];
  #wait = randomBetween(...TRAFFIC.wait);
  #bigWait = randomBetween(...TRAFFIC.big.wait);
  #opened = false;
  #lastType = null;

  /**
   * @param isCloudy tells whether thick cloud covers the map point (x, y)
   * @returns true when a flight started or ended
   */
  update(seconds, view, isCloudy = () => false) {
    const before = this.flights;
    if (!this.#opened) {
      this.#opened = true;
      this.flights = [true, false].map((big) => this.#launchInside(view, big));
    }
    this.flights.forEach((flight) => move(flight, seconds, isCloudy));
    this.flights = this.flights.filter((flight) => flight.distanceLeft > 0 || isOnScreen(flight, view));

    this.#wait -= seconds;
    this.#bigWait -= seconds;
    if (this.#wait <= 0) {
      this.#wait = randomBetween(...TRAFFIC.wait);
      const big = this.#bigWait <= 0 && this.flights.filter(isBig).length < TRAFFIC.big.max;
      if (big) this.#bigWait = randomBetween(...TRAFFIC.big.wait);
      if (this.flights.length < TRAFFIC.max) this.flights = [...this.flights, this.#launch(view, big)];
    }
    return this.flights.length !== before.length || this.flights.some((flight, i) => flight !== before[i]);
  }

  /** Starts part of the way along, low, so the closed clouds hide it until they part. */
  #launchInside(view, big) {
    const flight = this.#launch(view, big, ({ aboveClouds }) => !aboveClouds);
    const done = flight.distanceLeft * randomBetween(0.3, 0.42);
    flight.x += Math.cos(flight.heading) * done;
    flight.y += Math.sin(flight.heading) * done;
    flight.distanceLeft -= done;
    return flight;
  }

  #launch(view, big, suits = () => true) {
    const kind = big && Math.random() < TRAFFIC.big.planeChance ? 'aircraft' : 'bird';
    const catalogue = kind === 'aircraft' ? AIRCRAFT : BIRDS;
    const type = pickRandom(
      Object.keys(catalogue).filter((name) => {
        const spec = catalogue[name];
        return name !== this.#lastType && suits(spec) && (kind === 'aircraft' || Boolean(spec.big) === big);
      }),
    );
    this.#lastType = type;
    return createFlight(kind, catalogue[type], view);
  }
}

export function createFlight(kind, spec, view) {
  const reach = (Math.hypot(view.width, view.height) / 2 + 130) / view.scale;
  const heading = randomBetween(-0.55, 0.55) + (Math.random() < 0.5 ? 0 : Math.PI);
  const passX = view.x + (randomBetween(-0.3, 0.3) * view.width) / view.scale;
  const passY = view.y + (randomBetween(-0.32, 0.32) * view.height) / view.scale;

  const flight = {
    id: nextId,
    kind,
    spec,
    heading, // radians on the map: 0 is east, clockwise
    roll: 0,
    x: passX - Math.cos(heading) * reach,
    y: passY - Math.sin(heading) * reach,
    speed: randomBetween(...spec.speed) / view.scale,
    distanceLeft: reach * 2.15,
    age: randomBetween(0, 9),
    phase: randomBetween(0, TWO_PI),
    goesUp: Boolean(spec.aboveClouds),
    untilDive: randomBetween(1, DIVES.below[1]),
    ...levelFlight(spec),
  };
  nextId += 1;

  if (kind === 'bird') {
    flight.members = createMembers(spec);
    if (spec.style === 'soaring') {
      flight.circling = {
        startsAfter: reach * randomBetween(0.75, 1.15),
        seconds: randomBetween(14, 26),
        turn: randomBetween(0.34, 0.48) * (Math.random() < 0.5 ? -1 : 1),
      };
    }
  }
  return flight;
}

const levelFlight = (spec) => ({ height: spec.aboveClouds ? 1 : 0, pitch: 0, heightDelay: 0 });

function move(flight, seconds, isCloudy) {
  flight.age += seconds;
  const turn = turnRate(flight, seconds);
  flight.heading += turn * seconds;
  flight.roll += (turn * 1.1 - flight.roll) * Math.min(1, seconds * 2.5); // lean into turns
  flight.x += Math.cos(flight.heading) * flight.speed * seconds;
  flight.y += Math.sin(flight.heading) * flight.speed * seconds;
  flight.distanceLeft -= flight.speed * seconds;
  flight.members?.forEach((member) => flap(member, flight.spec, seconds));
  changeHeight(flight, seconds, isCloudy);
}

/** Height runs from 0, under the clouds, to 1, above them. Each bird of a group has its own. */
function changeHeight(flight, seconds, isCloudy) {
  if (flight.spec.aboveClouds) return;
  const bodies = flight.members ?? [flight];
  flight.untilDive -= seconds;
  // Climbing waits for a cloud to break through; there is nothing to see over open land.
  if (flight.untilDive <= 0 && (flight.goesUp || isCloudy(flight.x, flight.y))) {
    flight.goesUp = !flight.goesUp;
    flight.untilDive = DIVES.seconds + randomBetween(...(flight.goesUp ? DIVES.above : DIVES.below));
    bodies.forEach((body, i) => {
      body.heightDelay = i * randomBetween(0.1, 0.25); // one after the other
    });
  }
  bodies.forEach((body) => {
    body.heightDelay -= seconds;
    const step = body.heightDelay > 0 ? 0 : seconds / DIVES.seconds;
    const change = clamp((flight.goesUp ? 1 : 0) - body.height, -step, step);
    body.height += change;
    const climbing = seconds > 0 ? (change / seconds) * DIVES.seconds : 0; // -1: diving, 1: climbing
    body.pitch += (climbing * 0.5 - body.pitch) * Math.min(1, seconds * 5);
  });
}

function turnRate(flight, seconds) {
  const { circling, spec, age, phase } = flight;
  if (circling && circling.seconds > 0) {
    circling.startsAfter -= flight.speed * seconds;
    if (circling.startsAfter < 0) {
      circling.seconds -= seconds;
      return circling.turn;
    }
  }
  if (spec.style === 'darting') return Math.sin(age * 1.5 + phase) * 0.55;
  if (flight.kind === 'bird') return Math.sin(age * 0.45 + phase) * 0.06;
  return 0;
}

/** member.beat runs from 0 to 1 during one wing beat; member.glide counts gliding seconds down. */
function flap(member, spec, seconds) {
  if (member.glide > 0) {
    member.glide -= seconds;
    return;
  }
  member.beat += seconds * spec.beatsPerSecond * member.size;
  if (member.beat < 1) return;
  member.beat -= 1;
  if (Math.random() < spec.glideChance) {
    member.glide = spec.style === 'soaring' ? randomBetween(2, 6) : randomBetween(0.5, 1.6);
  }
}

function isOnScreen(flight, view) {
  const edge = 150 / view.scale;
  return (
    Math.abs(flight.x - view.x) < view.width / 2 / view.scale + edge &&
    Math.abs(flight.y - view.y) < view.height / 2 / view.scale + edge
  );
}

/* ---- groups of birds ---- */

export function groupCount({ company: [alone, pair], groupSize }) {
  const chance = Math.random();
  if (chance < alone) return 1;
  if (chance < alone + pair) return 2;
  return Math.round(randomBetween(...groupSize));
}

/** Each formation gives [forward, sideways] for bird number i, in wing widths. */
const FORMATIONS = {
  pair: (i) => [-randomBetween(0.3, 1.1) * i, randomBetween(0.8, 1.3) * i],
  vee: (i) => {
    const row = Math.ceil(i / 2);
    return [-row * 0.8, row * 0.72 * (i % 2 ? 1 : -1)];
  },
  line: (i) => [-i * 0.85, i * 0.5],
  loose: (i) => {
    const distance = i ? 0.8 + i * 0.34 : 0;
    return [Math.cos(i * 2.4) * distance, Math.sin(i * 2.4) * distance];
  },
};

function createMembers(spec) {
  const count = groupCount(spec);
  let formation = pickRandom(['vee', 'line', 'loose']);
  if (count === 2) formation = 'pair';
  else if (spec.style === 'darting') formation = 'loose';

  return Array.from({ length: count }, (_, i) => {
    const [forward, sideways] = FORMATIONS[formation](i);
    const uneven = i ? 0.13 : 0;
    return {
      forward: (forward + randomBetween(-uneven, uneven)) * spec.span,
      sideways: (sideways + randomBetween(-uneven, uneven)) * spec.span,
      size: randomBetween(0.92, 1.08),
      phase: randomBetween(0, TWO_PI),
      beat: Math.random(),
      ...levelFlight(spec),
      glide: spec.style === 'soaring' ? randomBetween(1, 3) : 0,
    };
  });
}
