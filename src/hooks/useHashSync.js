import { useEffect } from 'react';
import { findPlace } from '../data/places.js';
import { useMapStore } from '../store/useMapStore.js';

const readHash = () => window.location.hash.slice(1);

/** Keeps the page address (#angkor-wat) and the open place the same, so places can be shared. */
export function useHashSync() {
  const selectedId = useMapStore((state) => state.selectedId);

  useEffect(() => {
    const openFromHash = () => {
      const { selectedId: current, selectPlace, closePanel } = useMapStore.getState();
      const id = readHash();
      if (id === (current ?? '')) return; // the address only followed a click
      if (findPlace(id)) selectPlace(id);
      else if (current) closePanel();
    };
    if (findPlace(readHash())) openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  useEffect(() => {
    // Read the newest choice: on the first run the effect above may just have changed it.
    const id = useMapStore.getState().selectedId ?? '';
    try {
      if (readHash() !== id) window.location.hash = id;
    } catch {
      // Some embedded pages may not change their address. The panel works without it.
    }
  }, [selectedId]);
}
