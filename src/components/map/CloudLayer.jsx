import { useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { RepeatWrapping, ShaderMaterial, TextureLoader } from 'three';
import { LOOK } from '../../data/look.js';
import { mapView } from '../../lib/mapView.js';
import { assetUrl, prefersReducedMotion } from '../../lib/utils.js';
import cloudShape from './cloudShape.glsl?raw';
import fragmentShader from './clouds.frag.glsl?raw';
import vertexShader from './clouds.vert.glsl?raw';
import { cloudUniforms } from './cloudUniforms.js';

const OPENING_SECONDS = 2.6;

function createMaterial(mask, clouds) {
  clouds.wrapS = RepeatWrapping;
  clouds.wrapT = RepeatWrapping;
  clouds.flipY = false;
  mask.flipY = false;
  cloudUniforms.uMask.value = mask;
  cloudUniforms.uClouds.value = clouds;
  // Made here and not in JSX, because React Three Fiber would copy the shared uniforms.
  return new ShaderMaterial({
    uniforms: cloudUniforms,
    vertexShader,
    fragmentShader: `${cloudShape}\n${fragmentShader}`,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
}

/** Clouds over everything that is not Cambodia. They part when the page opens, then drift, billow and smoke. */
export default function CloudLayer() {
  const [mask, clouds] = useLoader(TextureLoader, [assetUrl('map/cloud-mask.png'), assetUrl('map/clouds.jpg')]);
  const still = useMemo(prefersReducedMotion, []);
  const material = useMemo(() => createMaterial(mask, clouds), [mask, clouds]);
  const age = useRef(0);

  useFrame(({ gl }, delta) => {
    const { uResolution, uCentre, uScale, uTime, uOpen } = cloudUniforms;
    gl.getDrawingBufferSize(uResolution.value);
    uCentre.value.set(mapView.x, mapView.y);
    uScale.value = (mapView.scale * uResolution.value.x) / Math.max(1, mapView.width);
    if (!still) age.current += Math.min(delta, 0.1);
    uTime.value = 40 + age.current * LOOK.cloudSpeed;
    uOpen.value = still ? 1 : 1 - (1 - Math.min(1, age.current / OPENING_SECONDS)) ** 3;
  });

  return (
    <mesh frustumCulled={false} renderOrder={10} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}
