import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { DoubleSide, MeshLambertMaterial, PlaneGeometry, ShaderMaterial } from 'three';
import { isCloudy } from '../../lib/cloudMap.js';
import { boatLength, Fleet } from '../../lib/fleet.js';
import { mapView } from '../../lib/mapView.js';
import { isWater } from '../../lib/waterMap.js';
import FlyerRig from '../flyers/FlyerRig.jsx';
import { boatGeometries, HULL_WIDTH } from './boatModels.js';
import { cloudUniforms } from './cloudUniforms.js';
import fragmentShader from './wake.frag.glsl?raw';
import vertexShader from './wake.vert.glsl?raw';

const paintwork = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
const wakeGeometry = new PlaneGeometry(3.7, 2).rotateX(-Math.PI / 2).translate(-1.15, 0, 0);

function createWake(kind) {
  return new ShaderMaterial({
    uniforms: {
      uNoise: cloudUniforms.uNoise,
      uTravel: { value: 0 },
      uStrength: { value: 0 },
      uPresence: { value: 0 },
      uWidth: { value: HULL_WIDTH[kind] },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: DoubleSide,
  });
}

function Boat({ boat }) {
  const hull = useRef(null);
  const water = useRef(null);
  const wake = useMemo(() => createWake(boat.kind), [boat.kind]);
  useEffect(() => () => wake.dispose(), [wake]);

  useFrame((_, delta) => {
    const { x, y, heading, age, phase, going, pace, presence, turning, spec } = boat;
    const scale = boatLength(boat, mapView) * (0.6 + 0.4 * presence) * Math.min(1, presence * 4);
    const steady = spec.agility ?? 1; // big ships hardly rock
    const place = { x, y, heading, scale };
    hull.current.pose({
      ...place,
      z: 20,
      roll: Math.sin(age * 1.5 + phase) * 0.07 * steady + turning * 0.12,
      pitch: Math.sin(age * 1.1 + phase * 2) * 0.025 * steady + going * pace * 0.05,
    });
    water.current.pose({ ...place, z: -50, roll: 0, pitch: 0 });
    const { uTravel, uStrength, uPresence } = wake.uniforms;
    uTravel.value += going * pace * Math.min(delta, 0.1);
    uStrength.value = going * Math.min(1, 0.4 + pace * 0.9);
    uPresence.value = presence;
  });

  return (
    <>
      <FlyerRig ref={hull}>
        <mesh geometry={boatGeometries[boat.kind]} material={paintwork} renderOrder={4} />
      </FlyerRig>
      {/* Flat and below the boat, so the tilted water never leaves the camera's range. */}
      <FlyerRig ref={water} flat>
        <mesh geometry={wakeGeometry} material={wake} renderOrder={5} />
      </FlyerRig>
    </>
  );
}

/** Boats and ships on the sea, the great lake and the wide rivers. They appear after zooming in, under the clouds. */
export default function Boats() {
  const fleet = useMemo(() => new Fleet(isWater, isCloudy), []);
  const [boats, setBoats] = useState([]);

  // Priority -1 runs this before the boats read their positions in the same frame.
  useFrame((_, delta) => {
    if (!mapView.width) return;
    if (fleet.update(Math.min(delta, 0.1), mapView)) setBoats(fleet.boats);
  }, -1);

  return (
    <>
      <ambientLight intensity={1.7} color="#e4ecf7" />
      {/* From the upper left, like the light on the map. */}
      <directionalLight position={[-0.5, 0.766, 0.409]} intensity={2.6} color="#fff0d8" />
      {boats.map((boat) => (
        <Boat key={boat.id} boat={boat} />
      ))}
    </>
  );
}
