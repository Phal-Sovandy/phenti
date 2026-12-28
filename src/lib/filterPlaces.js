import { PLACES } from '../data/places.js';

/** The provinces that have places, in alphabetical order. */
export const PROVINCES = [...new Set(PLACES.map((place) => place.province))].sort();

/** The places that a filter button and the province menu show together. "saved" is the visitor's bookmarks. */
export function filterPlaces(filter, savedIds, province = 'all') {
  const places = province === 'all' ? PLACES : PLACES.filter((place) => place.province === province);
  if (filter === 'all') return places;
  if (filter === 'saved') return places.filter((place) => savedIds.includes(place.id));
  return places.filter((place) => place.category === filter);
}
