import { create } from 'zustand';
import { loadSaved, storeSaved } from '../lib/savedPlaces.js';
import { isFirstVisit, rememberVisit } from '../lib/welcome.js';

/** What the visitor has chosen. The map position lives in lib/mapView.js instead,
 *  because it changes on every frame and must not re-render React. */
export const useMapStore = create((set, get) => ({
  category: 'all',
  selectedId: null,
  aboutOpen: false,
  welcomeOpen: isFirstVisit(),
  suggestFor: null,
  savedIds: loadSaved(),

  setCategory: (category) => set({ category }),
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
    set(({ category }) => ({ savedIds, category: category === 'saved' && !savedIds.length ? 'all' : category })),
  toggleSaved: (id) => {
    const { savedIds, setSaved } = get();
    const next = savedIds.includes(id) ? savedIds.filter((saved) => saved !== id) : [...savedIds, id];
    storeSaved(next);
    setSaved(next);
  },
}));

export const selectPanelOpen = (state) => state.aboutOpen || state.selectedId !== null;
