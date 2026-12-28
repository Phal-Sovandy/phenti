import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { ShaderMaterial, Vector2 } from 'three';
import { mapView } from '../../lib/mapView.js';
import { cloudUniforms } from '../map/cloudUniforms.js';
import fragmentShader from './puffs.frag.glsl?raw';
import { puffGeometry, puffTime } from './puffPool.js';
import vertexShader from './puffs.vert.glsl?raw';

/** Bits of cloud thrown up where a flyer breaks through. They stay on their place on the map. */
export default function Puffs() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uNoise: cloudUniforms.uNoise,
          uNow: puffTime,
          uCentre: { value: new Vector2() },
          uSize: { value: new Vector2(1, 1) },
          uScale: { value: 1 },
          uPixelRatio: { value: 1 },
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ viewport }, delta) => {
    const { uCentre, uSize, uScale, uPixelRatio } = material.uniforms;
    puffTime.value += Math.min(delta, 0.12);
    uCentre.value.set(mapView.x, mapView.y);
    uSize.value.set(Math.max(1, mapView.width), Math.max(1, mapView.height));
    uScale.value = mapView.scale;
    uPixelRatio.value = viewport.dpr;
  });

  return <points frustumCulled={false} renderOrder={10} geometry={puffGeometry} material={material} />;
}
