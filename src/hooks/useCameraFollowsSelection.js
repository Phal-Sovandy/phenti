import { useEffect, useRef } from 'react';
import { findPlace } from '../data/places.js';
import { filterPlaces } from '../lib/filterPlaces.js';
import { mapView } from '../lib/mapView.js';
import { selectPanelOpen, useMapStore } from '../store/useMapStore.js';

/** Flies to a place when it opens, and back to the chosen province or the whole country when the panel closes. */
export function useCameraFollowsSelection() {
  const selectedId = useMapStore((state) => state.selectedId);
  const province = useMapStore((state) => state.province);
  const panelOpen = useMapStore(selectPanelOpen);
  const wasOpen = useRef(false);
  const lastProvince = useRef(province);

  useEffect(() => {
    mapView.panelOpen = panelOpen;
    const place = findPlace(selectedId);
    if (place) mapView.focusOn(place.map);
    else if (panelOpen || wasOpen.current || province !== lastProvince.current) {
      if (province === 'all') mapView.showAll();
      else mapView.showArea(filterPlaces('all', [], province).map(({ map }) => map));
    }
    lastProvince.current = province;
    wasOpen.current = panelOpen;
  }, [selectedId, panelOpen, province]);
}
