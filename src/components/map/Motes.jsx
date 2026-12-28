import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector2 } from 'three';
import { LOOK } from '../../data/look.js';
import { mapView } from '../../lib/mapView.js';
import { clamp, randomBetween } from '../../lib/utils.js';
import fragmentShader from './motes.frag.glsl?raw';
import vertexShader from './motes.vert.glsl?raw';

const MAX_MOTES = LOOK.motes * 2;
const REFERENCE_AREA = 1440 * 900;

function createMotes() {
  const seeds = new Float32Array(MAX_MOTES * 3); // place on the screen, and phase
  const depths = new Float32Array(MAX_MOTES); // 0: far and small, 1: near, large and soft
  for (let i = 0; i < MAX_MOTES; i += 1) {
    seeds.set([Math.random(), Math.random(), Math.random()], i * 3);
    depths[i] = randomBetween(0, 1) ** 2.5; // mostly far away
  }
  return { seeds, depths };
}

/** Golden specks that drift in the air. Near ones move more than the land when the map is dragged. */
export default function Motes() {
  const { seeds, depths } = useMemo(createMotes, []);
  const geometry = useRef(null);
  const material = useRef(null);
  const last = useRef(null);
  const uniforms = useMemo(
    () => ({
      uSize: { value: new Vector2(1, 1) },
      uPan: { value: new Vector2() },
      uPixelRatio: { value: 1 },
      uTime: { value: 0 },
    }),
    [],
  );

  useFrame(({ viewport }, delta) => {
    const { uSize, uPan, uPixelRatio, uTime } = material.current.uniforms;
    const { x, y, scale, width, height } = mapView;
    uSize.value.set(Math.max(1, width), Math.max(1, height));
    uPixelRatio.value = viewport.dpr;
    uTime.value += Math.min(delta, 0.1);
    // Adding up each step, in pixels, keeps the motes calm while the map zooms.
    if (last.current) {
      uPan.value.x -= (x - last.current.x) * scale;
      uPan.value.y -= (y - last.current.y) * scale;
    }
    last.current = { x, y };
    // Same density on every screen, so a phone draws fewer.
    const count = clamp(Math.round((LOOK.motes * width * height) / REFERENCE_AREA), 0, MAX_MOTES);
    geometry.current.setDrawRange(0, count);
  });

  return (
    <points frustumCulled={false} renderOrder={30}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[seeds, 3]} />
        <bufferAttribute attach="attributes-depth" args={[depths, 1]} />
      </bufferGeometry>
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
    </points>
  );
}
