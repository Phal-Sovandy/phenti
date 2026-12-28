import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector2 } from 'three';
import { LOOK } from '../../data/look.js';
import fragmentShader from './atmosphere.frag.glsl?raw';
import vertexShader from './clouds.vert.glsl?raw';

/** Warm sunlight from the upper left and darker corners, over the land and the clouds. */
export default function Atmosphere() {
  const material = useRef(null);
  const uniforms = useMemo(
    () => ({
      uResolution: { value: new Vector2() },
      uSunlight: { value: LOOK.sunlight },
      uVignette: { value: LOOK.vignette },
    }),
    [],
  );

  useFrame(({ gl }) => {
    gl.getDrawingBufferSize(material.current.uniforms.uResolution.value);
  });

  return (
    <mesh frustumCulled={false} renderOrder={20}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        premultipliedAlpha
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}
