import { mapView } from '../../lib/mapView.js';
import { clamp } from '../../lib/utils.js';

/** Flyers grow a little when the map is zoomed in, and are smaller on phones. */
export function flyerZoom() {
  return clamp((mapView.scale / mapView.fitScale) ** 0.45, 0.8, 2.4) * (mapView.isPhone ? 0.8 : 1);
}

/** Flyers look a little larger above the clouds, nearer to the viewer. */
export const heightScale = (height) => 0.92 + 0.16 * height;

/** Pixels from the middle of the screen, for a point (forward, sideways) away from the flight. */
export function flyerPosition(flight, zoom, forward = 0, sideways = 0) {
  const cos = Math.cos(flight.heading);
  const sin = Math.sin(flight.heading);
  return [
    (flight.x - mapView.x) * mapView.scale + (forward * cos - sideways * sin) * zoom,
    (flight.y - mapView.y) * mapView.scale + (forward * sin + sideways * cos) * zoom,
  ];
}
