import { useEffect } from 'react';
import { mapView } from '../lib/mapView.js';
import { clamp } from '../lib/utils.js';

const KEY_STEP = 90;
const ARROWS = {
  ArrowLeft: [KEY_STEP, 0],
  ArrowRight: [-KEY_STEP, 0],
  ArrowUp: [0, KEY_STEP],
  ArrowDown: [0, -KEY_STEP],
};

/** Drag, pinch, wheel, double-click and keyboard control of the map. */
export function useMapGestures(ref) {
  useEffect(() => {
    const element = ref.current;
    const fingers = new Map();
    const onMarker = (event) => event.target.closest('button');

    const pointerDown = (event) => {
      if (onMarker(event)) return;
      element.setPointerCapture(event.pointerId);
      fingers.set(event.pointerId, [event.clientX, event.clientY]);
      element.dataset.dragging = '';
    };

    const pointerMove = (event) => {
      const last = fingers.get(event.pointerId);
      if (!last) return;
      const now = [event.clientX, event.clientY];
      const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        mapView.panBy((now[0] - last[0]) / 2, (now[1] - last[1]) / 2);
        const before = Math.hypot(last[0] - other[0], last[1] - other[1]);
        const after = Math.hypot(now[0] - other[0], now[1] - other[1]);
        if (before > 5) mapView.zoomAt(after / before, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
      } else {
        mapView.panBy(now[0] - last[0], now[1] - last[1]);
      }
      fingers.set(event.pointerId, now);
    };

    const pointerUp = (event) => {
      fingers.delete(event.pointerId);
      if (!fingers.size) delete element.dataset.dragging;
    };

    const wheel = (event) => {
      event.preventDefault();
      const distance = clamp(event.deltaY * (event.deltaMode ? 18 : 1), -160, 160);
      mapView.zoomAt(Math.exp(-distance * 0.0022), event.clientX, event.clientY);
    };

    const doubleClick = (event) => {
      if (!onMarker(event)) mapView.zoomAt(1.7, event.clientX, event.clientY);
    };

    const keyDown = (event) => {
      if (event.target !== document.body) return;
      if (ARROWS[event.key]) mapView.panBy(...ARROWS[event.key]);
      else if (event.key === '+' || event.key === '=') mapView.zoomAt(1.4);
      else if (event.key === '-') mapView.zoomAt(1 / 1.4);
    };

    element.addEventListener('pointerdown', pointerDown);
    element.addEventListener('pointermove', pointerMove);
    element.addEventListener('pointerup', pointerUp);
    element.addEventListener('pointercancel', pointerUp);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('dblclick', doubleClick);
    window.addEventListener('keydown', keyDown);
    return () => {
      element.removeEventListener('pointerdown', pointerDown);
      element.removeEventListener('pointermove', pointerMove);
      element.removeEventListener('pointerup', pointerUp);
      element.removeEventListener('pointercancel', pointerUp);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('dblclick', doubleClick);
      window.removeEventListener('keydown', keyDown);
    };
  }, [ref]);
}
