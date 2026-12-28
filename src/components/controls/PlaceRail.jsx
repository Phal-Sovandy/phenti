import { useEffect, useRef } from 'react';
import { CATEGORIES } from '../../data/categories.js';
import { useCardPhotos } from '../../hooks/useCardPhotos.js';
import { filterPlaces } from '../../lib/filterPlaces.js';
import { prefersReducedMotion } from '../../lib/utils.js';
import { selectPanelOpen, useMapStore } from '../../store/useMapStore.js';
import CategoryIcon from '../CategoryIcon.jsx';
import PlaceIllustration from '../panel/PlaceIllustration.jsx';
import styles from './PlaceRail.module.css';

/** The row of photo cards at the bottom: another way to reach every place. */
export default function PlaceRail() {
  const { category, province, selectedId, savedIds, selectPlace } = useMapStore();
  const panelOpen = useMapStore(selectPanelOpen);
  const places = filterPlaces(category, savedIds, province);

  const rail = useRef(null);
  const photos = useCardPhotos(330);

  // Bring the open place into view, however it was opened.
  useEffect(() => {
    const button = rail.current.querySelector('[aria-current="true"]');
    if (!button) return;
    const left = button.offsetLeft - (rail.current.clientWidth - button.offsetWidth) / 2;
    rail.current.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [selectedId, category, province]);

  const scrollSideways = (event) => {
    if (!event.deltaX) event.currentTarget.scrollLeft += event.deltaY;
  };

  return (
    <nav ref={rail} className={styles.rail} data-panel-open={panelOpen || undefined} aria-label="All places" onWheel={scrollSideways}>
      {places.map((place) => {
        const { color } = CATEGORIES[place.category];
        return (
          <button key={place.id} type="button" style={{ '--category': color }} aria-current={place.id === selectedId} onClick={() => selectPlace(place.id)}>
            {!place.photos.length && <PlaceIllustration place={place} />}
            {photos[place.id] && <img crossOrigin="anonymous" src={photos[place.id]} alt="" loading="lazy" draggable="false" />}
            <span className={styles.icon}>
              <CategoryIcon category={place.category} cutout={color} size={13} />
            </span>
            {savedIds.includes(place.id) && (
              <span className={styles.saved} role="img" aria-label="Saved">
                <CategoryIcon category="saved" size={14} />
              </span>
            )}
            <span className={styles.name}>{place.name}</span>
          </button>
        );
      })}
    </nav>
  );
}
