import { findPlace } from '../data/places.js';

export const SAVED_KEY = 'phenti.saved';

/** The ids of the bookmarked places, kept in this browser. Anything unknown or broken is left out. */
export function loadSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(SAVED_KEY));
    return Array.isArray(ids) ? [...new Set(ids)].filter(findPlace) : [];
  } catch {
    return []; // storage is blocked or the text is damaged
  }
}

export function storeSaved(ids) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
  } catch {
    // Storage is blocked or full. The bookmarks still work until the page closes.
  }
}
