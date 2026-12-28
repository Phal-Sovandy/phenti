import { useEffect, useMemo } from 'react';
import { isCloudy } from '../../lib/cloudMap.js';
import { mapView } from '../../lib/mapView.js';
import cloudShape from '../map/cloudShape.glsl?raw';
import { cloudUniforms } from '../map/cloudUniforms.js';
import { shadowMaterial as shadowBase } from './FlyerRig.jsx';
import { addPuff } from './puffPool.js';

const BREAKS_SURFACE_AT = 0.6; // height at which most of the flyer comes out of the cloud

// Low hollows of the cloud let go of the flyer first, high puffs last.
const HIDE = `
{
  vec2 mapPoint = mapPointHere();
  float outside = distanceOutside(mapPoint) + closingClouds();
  if (outside > 0.5) {
    float cloudTop = cloudAt(mapPoint).y;
    float level = mix(-0.6, 1.5, uHeight);
    float under = 1.0 - smoothstep(-0.14, 0.14, level - cloudTop);
    gl_FragColor.a *= 1.0 - under * coverFrom(densityFrom(outside, cloudTop));
    if (gl_FragColor.a < 0.01) discard;
  }
}`;

function createMaterials(base) {
  const uHeight = { value: 0 };
  const hideInClouds = (shader) => {
    Object.assign(shader.uniforms, cloudUniforms, { uHeight });
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uHeight;\n${cloudShape}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${HIDE}`);
  };
  const material = base.clone();
  material.transparent = true;
  material.onBeforeCompile = hideInClouds;
  const shadowMaterial = shadowBase.clone();
  shadowMaterial.onBeforeCompile = hideInClouds;
  return { uHeight, hideInClouds, material, shadowMaterial };
}

/**
 * Lets one flyer disappear under the clouds and break through them with a puff.
 * Call update() on every frame with whatever holds the height, and the place and size in pixels.
 */
export function useCloudBreak(base) {
  const flyer = useMemo(() => {
    const { uHeight, ...materials } = createMaterials(base);
    let last = null;
    const update = (body, flight, x, y, size) => {
      const { height } = body;
      uHeight.value = height;
      const broke = last !== null && last < BREAKS_SURFACE_AT !== height < BREAKS_SURFACE_AT;
      last = height;
      if (!broke) return;
      const mapX = mapView.x + x / mapView.scale;
      const mapY = mapView.y + y / mapView.scale;
      if (isCloudy(mapX, mapY)) {
        addPuff({ x: mapX, y: mapY, heading: flight.heading, speed: flight.speed, size: size / mapView.scale });
      }
    };
    return { ...materials, update };
  }, [base]);

  useEffect(
    () => () => {
      flyer.material.dispose();
      flyer.shadowMaterial.dispose();
    },
    [flyer],
  );
  return flyer;
}
