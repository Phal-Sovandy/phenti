/**
 * Everything that flies over the map.
 *
 * span   wing width on screen, in pixels
 * speed  [slowest, fastest], in pixels a second
 */

/**
 * wait: seconds between arrivals; max: how many flights can be in the air together.
 * big: the same for planes and big birds, which are a rarer sight. planeChance: how many of them are planes.
 * The page opens with one big and one small flyer already over the country.
 */
export const TRAFFIC = {
  wait: [6, 12],
  max: 4,
  big: { wait: [40, 70], max: 1, planeChance: 0.5 },
};

/**
 * Small planes and birds fly under the clouds and now and then break through them. Jets stay above.
 * below, above: [shortest, longest] stay in seconds; seconds: how long one climb or dive takes.
 */
export const DIVES = { below: [1.5, 4], above: [4, 8], seconds: 1.7 };

/** Propeller positions use the model's own axes: x forward, y up, z right; wing width = 1. */
export const AIRCRAFT = {
  jet: { model: 'jet', span: 98, speed: [88, 118], aboveClouds: true, contrail: true, propellers: [] },
  cessna: {
    model: 'cessna',
    span: 62,
    speed: [50, 64],
    propellers: [{ position: [0.3594, -0.0045, 0], radius: 0.0865, blades: 2 }],
  },
  // Twin Otter: a short take-off and landing (STOL) aircraft
  otter: {
    model: 'otter',
    span: 80,
    speed: [56, 72],
    propellers: [
      { position: [0.2259, 0.0551, 0.1403], radius: 0.0651, blades: 3 },
      { position: [0.2259, 0.0551, -0.1403], radius: 0.0651, blades: 3 },
    ],
  },
  // STOL bush plane with big tyres
  cub: {
    model: 'cub',
    span: 58,
    speed: [44, 56],
    propellers: [{ position: [0.3101, 0, 0], radius: 0.0935, blades: 2 }],
  },
};

/**
 * beatsPerSecond  wing beats
 * glideChance     chance to stop flapping after a beat
 * company         chances of coming [alone, as a pair, in a group]; they add up to 1
 * groupSize       [smallest, largest] group
 * big             comes as rarely as the planes
 * style           'straight', 'soaring' (circles for a while) or 'darting' (swerves)
 */
export const BIRDS = {
  crane: {
    model: 'crane', big: true, span: 50, speed: [40, 54], beatsPerSecond: 0.95, glideChance: 0.16,
    company: [0.42, 0.4, 0.18], groupSize: [3, 5], style: 'straight',
  },
  egret: {
    model: 'egret', span: 36, speed: [42, 56], beatsPerSecond: 1.25, glideChance: 0.12,
    company: [0.5, 0.2, 0.3], groupSize: [3, 8], style: 'straight',
  },
  kite: {
    model: 'kite', big: true, span: 46, speed: [36, 46], beatsPerSecond: 0.9, glideChance: 0.75,
    company: [0.88, 0.12, 0], groupSize: [1, 1], style: 'soaring',
  },
  swallow: {
    model: 'swallow', span: 24, speed: [62, 86], beatsPerSecond: 2.6, glideChance: 0.3,
    company: [0.45, 0.25, 0.3], groupSize: [3, 7], style: 'darting',
  },
};
