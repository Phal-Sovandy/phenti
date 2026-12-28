import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Contrail from './Contrail.jsx';
import FlyerRig from './FlyerRig.jsx';
import Propeller from './Propeller.jsx';
import { flyerPosition, flyerZoom, heightScale } from './flyerPose.js';
import { useCloudBreak } from './useCloudBreak.js';
import { useFlyerModel } from './useFlyerModel.js';

export default function Aircraft({ flight }) {
  const { spec } = flight;
  const model = useFlyerModel(spec.model);
  const { geometry } = model;
  const { material, shadowMaterial, hideInClouds, update } = useCloudBreak(model.material);
  const plane = useRef(null);
  const shadow = useRef(null);

  useFrame(() => {
    const zoom = flyerZoom();
    const [x, y] = flyerPosition(flight, zoom);
    const altitude = spec.span * (0.2 + 0.2 * flight.height) * zoom; // how far the shadow falls behind
    const roll = flight.roll + Math.sin(flight.age * 0.8 + flight.phase) * 0.05;
    const pose = { heading: flight.heading, roll, pitch: flight.pitch, scale: spec.span * zoom * heightScale(flight.height) };
    update(flight, flight, x, y, spec.span * zoom);
    plane.current.pose({ ...pose, x, y, z: 300 + (flight.id % 5) * 60 });
    shadow.current.pose({ ...pose, x: x + altitude, y: y + altitude * 1.4, z: -500 });
  });

  return (
    <>
      <FlyerRig ref={plane}>
        <mesh geometry={geometry} material={material} />
        {spec.propellers.map((propeller) => (
          <Propeller key={propeller.position.join()} {...propeller} hideInClouds={hideInClouds} />
        ))}
        {spec.contrail && <Contrail />}
      </FlyerRig>
      <FlyerRig ref={shadow} flat>
        <mesh geometry={geometry} material={shadowMaterial} />
      </FlyerRig>
    </>
  );
}
