import { useEffect, useRef } from 'react';
import { findPlace } from '../data/places.js';
import { mapView } from '../lib/mapView.js';
import { selectPanelOpen, useMapStore } from '../store/useMapStore.js';

/** Flies to a place when it opens, and back to the whole country when the panel closes. */
export function useCameraFollowsSelection() {
  const selectedId = useMapStore((state) => state.selectedId);
  const panelOpen = useMapStore(selectPanelOpen);
  const wasOpen = useRef(false);

  useEffect(() => {
    mapView.panelOpen = panelOpen;
    const place = findPlace(selectedId);
    if (place) mapView.focusOn(place.map);
    else if (panelOpen || wasOpen.current) mapView.showAll();
    wasOpen.current = panelOpen;
  }, [selectedId, panelOpen]);
}
