import { Vector2 } from 'three';
import { LOOK } from '../../data/look.js';
import { MAP_HEIGHT, MAP_WIDTH } from '../../lib/constants.js';
import { createSmokeNoise } from './smokeNoise.js';

/** The clouds at this moment. CloudLayer updates them; the flyers read them to hide in the same clouds. */
export const cloudUniforms = {
  uMask: { value: null },
  uClouds: { value: null },
  uNoise: { value: createSmokeNoise() },
  uSmoke: { value: LOOK.smoke },
  uResolution: { value: new Vector2(1, 1) },
  uCentre: { value: new Vector2() },
  uMapSize: { value: new Vector2(MAP_WIDTH, MAP_HEIGHT) },
  uScale: { value: 1 },
  uTime: { value: 40 },
  uOpen: { value: 0 },
};
