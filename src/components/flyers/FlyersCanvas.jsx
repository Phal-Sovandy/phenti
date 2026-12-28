import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Flyers from './Flyers.jsx';
import Puffs from './Puffs.jsx';

/** A see-through canvas above the markers. One unit is one pixel, with (0, 0) in the middle. */
export default function FlyersCanvas({ paused }) {
  return (
    <Canvas
      orthographic
      flat
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 1000], near: 1, far: 2000 }}
    >
      <ambientLight intensity={1.9} color="#e4ecf7" />
      {/* From the upper left, like the light on the map. */}
      <directionalLight position={[-0.5, 0.766, 0.409]} intensity={2.7} color="#fff6e6" />
      <Suspense fallback={null}>
        <Flyers />
        <Puffs />
      </Suspense>
    </Canvas>
  );
}
