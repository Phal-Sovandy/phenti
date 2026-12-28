import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { PLACES } from '../../data/places.js';
import { filterPlaces } from '../../lib/filterPlaces.js';
import { isDot, layoutDots, layoutMarkers, modelSizeFor } from '../../lib/layoutMarkers.js';
import { useIdleFlag } from '../../hooks/useIdleFlag.js';
import { mapView } from '../../lib/mapView.js';
import { useMapStore } from '../../store/useMapStore.js';
import Marker from './Marker.jsx';
import styles from './MarkerLayer.module.css';

const LEADER_MIN = 9; // pixels a marker must have moved before it gets a dotted line
const DOTS_HIDE_AFTER = 5000; // milliseconds without any movement, touch or key

/**
 * Temple models and pins. React creates the elements once; their positions are written
 * straight to the page when the map moves, which keeps dragging smooth.
 */
export default function MarkerLayer() {
  const category = useMapStore((state) => state.category);
  const province = useMapStore((state) => state.province);
  const filtered = category !== 'all' || province !== 'all';
  const selectedId = useMapStore((state) => state.selectedId);
  // Bookmarks only matter here while they are the filter.
  const savedIds = useMapStore((state) => (state.category === 'saved' ? state.savedIds : null));
  const layer = useRef(null);
  const labelWidths = useRef({});
  useIdleFlag(layer, DOTS_HIDE_AFTER);

  const places = useMemo(
    () => {
      const chosen = filterPlaces(category, savedIds, province);
      return PLACES.filter((place) => chosen.includes(place) || place.id === selectedId);
    },
    [category, savedIds, province, selectedId],
  );

  useLayoutEffect(() => {
    const element = (kind, id) => layer.current.querySelector(`[data-${kind}="${id}"]`);

    const update = () => {
      if (!mapView.width) return;
      layer.current.style.setProperty('--model-size', `${modelSizeFor(mapView)}px`);
      const dots = [];
      const fullSize = places.filter((place) => {
        const dot = isDot(place, mapView, filtered, selectedId);
        const button = element('marker', place.id);
        button.toggleAttribute('data-dot', dot);
        if (dot) {
          dots.push(place);
          button.dataset.labelSide = 'hidden';
          button.removeAttribute('data-compact');
          element('leader', place.id).style.display = 'none';
        }
        return !dot;
      });
      for (const { id } of fullSize) {
        labelWidths.current[id] ||= element('marker', id).querySelector('[data-label]').offsetWidth;
      }
      const markers = layoutMarkers(fullSize, mapView, labelWidths.current, selectedId);
      for (const marker of markers) {
        const button = element('marker', marker.id);
        moveTo(button, marker.x, marker.y);
        button.dataset.labelSide = marker.label;
        button.toggleAttribute('data-compact', marker.compact);
        drawLeader(element('leader', marker.id), marker);
      }
      for (const { id, x, y } of layoutDots(dots, mapView, markers)) moveTo(element('marker', id), x, y);
    };

    update();
    return mapView.subscribe(update);
  }, [places, filtered, selectedId]);

  // Names change width when the web font arrives.
  useEffect(() => {
    document.fonts?.ready.then(() => {
      labelWidths.current = {};
    });
  }, []);

  return (
    <div ref={layer} className={styles.layer}>
      <svg className={styles.leaders} aria-hidden="true">
        {places.map(({ id }) => (
          <g key={id} data-leader={id}>
            <line />
            <circle r="3.5" />
          </g>
        ))}
      </svg>
      {places.map((place) => (
        <Marker key={place.id} place={place} selected={place.id === selectedId} />
      ))}
    </div>
  );
}

function moveTo(button, x, y) {
  button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}

function drawLeader(group, { x, y, anchorX, anchorY }) {
  const moved = Math.hypot(x - anchorX, y - anchorY) > LEADER_MIN;
  group.style.display = moved ? '' : 'none';
  if (!moved) return;
  const [line, dot] = group.children;
  line.setAttribute('x1', anchorX);
  line.setAttribute('y1', anchorY);
  line.setAttribute('x2', x);
  line.setAttribute('y2', y);
  dot.setAttribute('cx', anchorX);
  dot.setAttribute('cy', anchorY);
}
