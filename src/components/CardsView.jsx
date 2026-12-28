import { useEffect, useRef } from 'react';
import { CATEGORIES } from '../data/categories.js';
import { useCardPhotos } from '../hooks/useCardPhotos.js';
import { filterPlaces } from '../lib/filterPlaces.js';
import { selectPanelOpen, useMapStore } from '../store/useMapStore.js';
import CategoryIcon from './CategoryIcon.jsx';
import PlaceIllustration from './panel/PlaceIllustration.jsx';
import styles from './CardsView.module.css';

/** The other way to look around: all chosen places as large cards to scroll through. */
export default function CardsView() {
  const { category, province, selectedId, savedIds, selectPlace } = useMapStore();
  const panelOpen = useMapStore(selectPanelOpen);
  const places = filterPlaces(category, savedIds, province);
  const page = useRef(null);
  const photos = useCardPhotos(500);

  useEffect(() => {
    page.current.scrollTop = 0;
  }, [category, province]);

  // Opening a place makes the page narrower and moves the cards, so bring its card back into view.
  useEffect(() => {
    page.current.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selectedId]);

  return (
    <main ref={page} className={styles.page} data-panel-open={panelOpen || undefined} aria-label="Places to visit in Cambodia">
      <div className={styles.grid}>
        {places.map((place) => {
          const { color, single } = CATEGORIES[place.category];
          return (
            <button
              key={place.id}
              type="button"
              className={styles.card}
              style={{ '--category': color }}
              aria-current={place.id === selectedId}
              onClick={() => selectPlace(place.id)}
            >
              <span className={styles.photo}>
                {!place.photos.length && <PlaceIllustration place={place} />}
                {photos[place.id] && <img crossOrigin="anonymous" src={photos[place.id]} alt="" loading="lazy" />}
                <span className={styles.category}>
                  <CategoryIcon category={place.category} cutout={color} size={15} />
                  {single}
                </span>
                {savedIds.includes(place.id) && (
                  <span className={styles.saved} role="img" aria-label="Saved">
                    <CategoryIcon category="saved" size={22} />
                  </span>
                )}
              </span>
              <span className={styles.text}>
                <span className={`khmer-title ${styles.khmerName}`} lang="km">
                  {place.khmerName}
                </span>
                <strong>{place.name}</strong>
                <small>{place.province}</small>
                <span className={styles.description}>{place.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
