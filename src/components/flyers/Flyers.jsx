import { useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { FlightDirector } from '../../lib/flightDirector.js';
import { isCloudy } from '../../lib/cloudMap.js';
import { mapView } from '../../lib/mapView.js';
import Aircraft from './Aircraft.jsx';
import Bird from './Bird.jsx';
import { preloadFlyerModels } from './useFlyerModel.js';

preloadFlyerModels();

/** Shows the flights in the air. Positions change inside useFrame, without re-rendering React. */
export default function Flyers() {
  // Not useState: live reload would keep a director with old rules.
  const director = useMemo(() => new FlightDirector(), []);
  const [flights, setFlights] = useState([]);

  // Priority -1 runs this before the models read their positions in the same frame.
  useFrame((_, delta) => {
    if (!mapView.width) return;
    if (director.update(Math.min(delta, 0.12), mapView, isCloudy)) setFlights(director.flights);
  }, -1);

  return flights.map((flight) =>
    flight.kind === 'aircraft' ? (
      <Aircraft key={flight.id} flight={flight} />
    ) : (
      flight.members.map((member, i) => <Bird key={`${flight.id}-${i}`} flight={flight} member={member} />)
    ),
  );
}
