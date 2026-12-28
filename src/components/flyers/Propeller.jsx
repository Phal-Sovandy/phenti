import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide } from 'three';

const TURNS_PER_SECOND = 3.4; // slow enough to be seen turning

/** Spinning blades on a faint disc, facing along the nose of the aircraft. */
export default function Propeller({ position, radius, blades, hideInClouds }) {
  const spinner = useRef(null);
  useFrame((_, delta) => {
    spinner.current.rotation.x += delta * TURNS_PER_SECOND * Math.PI * 2;
  });

  return (
    <group position={position}>
      <mesh rotation-y={Math.PI / 2}>
        <circleGeometry args={[radius, 32]} />
        <meshBasicMaterial onBeforeCompile={hideInClouds} color="#3c4850" transparent opacity={0.17} side={DoubleSide} depthWrite={false} />
      </mesh>
      <group ref={spinner}>
        {Array.from({ length: blades }, (_, i) => (
          <group key={i} rotation-x={(i / blades) * Math.PI * 2}>
            <mesh position-y={radius / 2}>
              <boxGeometry args={[radius * 0.04, radius, radius * 0.15]} />
              <meshStandardMaterial onBeforeCompile={hideInClouds} transparent color="#3a444b" roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
