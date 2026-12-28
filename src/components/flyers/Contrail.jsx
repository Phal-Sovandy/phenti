import { useMemo } from 'react';
import { BufferAttribute, DoubleSide, PlaneGeometry } from 'three';

const LENGTH = 2.3; // in wing widths
const ENGINES = [0.165, -0.165];

/** Two white trails that fade out behind the engines. */
export default function Contrail() {
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(LENGTH, 0.05, 8, 1);
    const { position } = plane.attributes;
    const colors = new Float32Array(position.count * 4);
    for (let i = 0; i < position.count; i += 1) {
      const along = position.getX(i) / LENGTH + 0.5; // 0: far end, 1: at the engine
      colors.set([1, 1, 1, along > 0.95 ? 0 : along * 0.75], i * 4);
      position.setY(i, position.getY(i) * (1.6 - along)); // wider at the far end
    }
    plane.setAttribute('color', new BufferAttribute(colors, 4));
    return plane;
  }, []);

  return ENGINES.map((z) => (
    <mesh key={z} geometry={geometry} position={[-LENGTH / 2 - 0.02, -0.07, z]} rotation-x={-Math.PI / 2}>
      <meshBasicMaterial vertexColors transparent depthWrite={false} side={DoubleSide} />
    </mesh>
  ));
}
