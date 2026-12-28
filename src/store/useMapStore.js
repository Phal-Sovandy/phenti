import { create } from 'zustand';
import { findPlace } from '../data/places.js';
import { filterPlaces } from '../lib/filterPlaces.js';
import { loadSaved, storeSaved } from '../lib/savedPlaces.js';
import { isFirstVisit, rememberVisit } from '../lib/welcome.js';

/** What the visitor has chosen. The map position lives in lib/mapView.js instead,
 *  because it changes on every frame and must not re-render React. */
export const useMapStore = create((set, get) => ({
  view: 'map', // or 'cards'
  category: 'all',
  province: 'all',
  selectedId: null,
  aboutOpen: false,
  welcomeOpen: isFirstVisit(),
  suggestFor: null,
  savedIds: loadSaved(),

  setView: (view) => set({ view }),
  setCategory: (category) => set({ category }),
  // Never leaves an empty map, and closes an open place that is somewhere else.
  setProvince: (province) =>
    set(({ category, savedIds, selectedId }) => ({
      province,
      category: filterPlaces(category, savedIds, province).length ? category : 'all',
      selectedId: province === 'all' || findPlace(selectedId)?.province === province ? selectedId : null,
    })),
  selectPlace: (selectedId) => set({ selectedId, aboutOpen: false }),
  openAbout: () => set({ selectedId: null, aboutOpen: true }),
  closePanel: () => set({ selectedId: null, aboutOpen: false }),
  openWelcome: () => set({ welcomeOpen: true }),
  closeWelcome: () => {
    rememberVisit();
    set({ welcomeOpen: false });
  },
  openSuggest: (suggestFor = 'map') => set({ suggestFor }),
  closeSuggest: () => set({ suggestFor: null }),
  setSaved: (savedIds) =>
    set(({ category, province }) => ({
      savedIds,
      category: filterPlaces(category, savedIds, province).length ? category : 'all',
    })),
  toggleSaved: (id) => {
    const { savedIds, setSaved } = get();
    const next = savedIds.includes(id) ? savedIds.filter((saved) => saved !== id) : [...savedIds, id];
    storeSaved(next);
    setSaved(next);
  },
}));

export const selectPanelOpen = (state) => state.aboutOpen || state.selectedId !== null;
