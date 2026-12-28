import { useEffect } from 'react';
import { SAVED_KEY, loadSaved } from '../lib/savedPlaces.js';
import { useMapStore } from '../store/useMapStore.js';

/** Shows bookmarks that were changed in another tab. */
export function useSavedSync() {
  useEffect(() => {
    const onStorage = ({ key }) => {
      if (key === SAVED_KEY || key === null) useMapStore.getState().setSaved(loadSaved());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}
