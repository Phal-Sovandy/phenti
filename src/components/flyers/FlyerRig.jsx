import { useImperativeHandle, useRef } from 'react';
import { LessDepth, MeshBasicMaterial } from 'three';
import { VIEW_TILT } from '../../lib/constants.js';

// Flattened parts all lie at the same depth, so "less" draws every pixel of a shadow only once.
export const shadowMaterial = new MeshBasicMaterial({
  color: '#1d2f36',
  transparent: true,
  opacity: 0.28,
  depthFunc: LessDepth,
});

/**
 * Holds one flying model and turns map movement into a 3D pose:
 * position on the screen > tilt of the view > heading > roll > pitch.
 *
 * ref.current.pose({ x, y, z, heading, roll, pitch, scale }) places it, in screen pixels.
 */
export default function FlyerRig({ ref, flat = false, children }) {
  const position = useRef(null);
  const turn = useRef(null);
  const lean = useRef(null);

  useImperativeHandle(ref, () => ({
    pose({ x, y, z, heading, roll, pitch, scale }) {
      position.current.position.set(x, -y, z);
      position.current.scale.set(scale, scale, flat ? 0 : scale);
      // The tilt squeezes the up-down direction, so turn a little more to follow the path on screen.
      turn.current.rotation.z = -Math.atan2(Math.sin(heading) / Math.cos(VIEW_TILT), Math.cos(heading));
      lean.current.rotation.set(roll, 0, pitch);
    },
  }));

  return (
    <group ref={position}>
      <group rotation-x={-VIEW_TILT}>
        <group ref={turn}>
          <group rotation-x={Math.PI / 2}>
            <group ref={lean}>{children}</group>
          </group>
        </group>
      </group>
    </group>
  );
}
