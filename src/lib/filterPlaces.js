import { PLACES } from '../data/places.js';

/** The places that a filter button shows. "saved" is the visitor's bookmarks. */
export function filterPlaces(filter, savedIds) {
  if (filter === 'all') return PLACES;
  if (filter === 'saved') return PLACES.filter((place) => savedIds.includes(place.id));
  return PLACES.filter((place) => place.category === filter);
}
