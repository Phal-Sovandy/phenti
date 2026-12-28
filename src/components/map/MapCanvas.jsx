import { Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { mapView } from '../../lib/mapView.js';
import { prefersReducedMotion } from '../../lib/utils.js';
import Atmosphere from './Atmosphere.jsx';
import Boats from './Boats.jsx';
import CloudLayer from './CloudLayer.jsx';
import Motes from './Motes.jsx';
import TerrainTiles from './TerrainTiles.jsx';

/** Points the camera at the current map view. Map y runs down, Three.js y runs up. */
function CameraRig() {
  useFrame(({ camera }) => {
    camera.position.set(mapView.x, -mapView.y, 100);
    camera.zoom = mapView.scale;
    camera.updateProjectionMatrix();
  });
  return null;
}

export default function MapCanvas({ paused }) {
  return (
    <Canvas
      orthographic
      frameloop={paused ? 'never' : 'always'}
      flat
      dpr={[1, 2]}
      gl={{ antialias: false }}
      camera={{ near: 0.1, far: 200 }}
      fallback={<p>This map needs WebGL, which this browser has turned off.</p>}
    >
      <color attach="background" args={['#cfdfb8']} />
      <CameraRig />
      <Suspense fallback={null}>
        <TerrainTiles />
        {!prefersReducedMotion() && <Boats />}
        <CloudLayer />
        <Atmosphere />
        {!prefersReducedMotion() && <Motes />}
      </Suspense>
    </Canvas>
  );
}
