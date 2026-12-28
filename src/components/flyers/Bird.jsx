import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import FlyerRig from './FlyerRig.jsx';
import { flyerPosition, flyerZoom, heightScale } from './flyerPose.js';
import { useCloudBreak } from './useCloudBreak.js';
import { useFlyerModel } from './useFlyerModel.js';

/**
 * The model rests in its gliding pose and has one morph target for each step of a wing beat.
 * This blends the two nearest steps, and fades to the gliding pose when the bird stops flapping.
 */
function poseWings(mesh, member, delta) {
  const weights = mesh.morphTargetInfluences;
  const steps = weights.length;
  const target = member.glide > 0 ? 0 : 1;
  mesh.userData.flapping = (mesh.userData.flapping ?? target) + (target - (mesh.userData.flapping ?? target)) * Math.min(1, delta * 7);

  const step = member.beat * steps;
  const first = Math.floor(step) % steps;
  const mix = step - Math.floor(step);
  weights.fill(0);
  weights[first] = (1 - mix) * mesh.userData.flapping;
  weights[(first + 1) % steps] = mix * mesh.userData.flapping;
}

export default function Bird({ flight, member }) {
  const { spec } = flight;
  const model = useFlyerModel(spec.model);
  const { geometry } = model;
  const { material, shadowMaterial, update } = useCloudBreak(model.material);
  const bird = useRef(null);
  const shadow = useRef(null);
  const birdMesh = useRef(null);
  const shadowMesh = useRef(null);

  useFrame((_, delta) => {
    poseWings(birdMesh.current, member, delta);
    shadowMesh.current.morphTargetInfluences = birdMesh.current.morphTargetInfluences;

    // Every bird drifts a little by itself, so a group never looks frozen.
    const forward = member.forward + Math.sin(flight.age * 0.9 + member.phase) * 3;
    const sideways = member.sideways + Math.cos(flight.age * 0.6 + member.phase) * 3;
    const zoom = flyerZoom();
    const [x, y] = flyerPosition(flight, zoom, forward, sideways);
    const altitude = (spec.style === 'soaring' ? 23 : 15) * (0.6 + 0.6 * member.height) * zoom;
    const size = spec.span * member.size * zoom;
    const pose = { heading: flight.heading, roll: flight.roll, pitch: member.pitch, scale: size * heightScale(member.height) };
    update(member, flight, x, y, size);
    bird.current.pose({ ...pose, x, y, z: 0 });
    shadow.current.pose({ ...pose, x: x + altitude, y: y + altitude * 1.45, z: -600 });
  });

  return (
    <>
      <FlyerRig ref={bird}>
        <mesh ref={birdMesh} args={[geometry, material]} />
      </FlyerRig>
      <FlyerRig ref={shadow} flat>
        <mesh ref={shadowMesh} args={[geometry, shadowMaterial]} />
      </FlyerRig>
    </>
  );
}
