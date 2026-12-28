import { useState } from 'react';
import { CATEGORIES } from '../../data/categories.js';
import { PLACES } from '../../data/places.js';
import { useMapStore } from '../../store/useMapStore.js';
import CategoryIcon from '../CategoryIcon.jsx';
import styles from './SearchBox.module.css';

const searchText = ({ name, khmerName, province, category }) =>
  `${name} ${khmerName} ${province} ${CATEGORIES[category].label}`.toLowerCase();

export default function SearchBox() {
  const selectPlace = useMapStore((state) => state.selectPlace);
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = term ? PLACES.filter((place) => searchText(place).includes(term)) : [];

  const open = (id) => {
    selectPlace(id);
    setQuery('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && matches.length) open(matches[0].id);
    if (event.key === 'Escape' && query) {
      event.stopPropagation();
      setQuery('');
    }
  };

  const handleBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setQuery('');
  };

  return (
    <div className={styles.search} onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <svg className={styles.lens} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0" />
      </svg>
      <input
        id="place-search"
        type="search"
        placeholder="Search"
        aria-label="Find a place"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {term && (
        <div className={styles.results}>
          {matches.map((place) => (
            <button key={place.id} type="button" onClick={() => open(place.id)}>
              <span className={styles.icon} style={{ background: CATEGORIES[place.category].color }}>
                <CategoryIcon category={place.category} cutout={CATEGORIES[place.category].color} size={17} />
              </span>
              <span>
                {place.name}
                <small>{place.province}</small>
              </span>
              <span className={`khmer-title ${styles.khmerName}`} lang="km">
                {place.khmerName}
              </span>
            </button>
          ))}
          {!matches.length && <p>No place found</p>}
        </div>
      )}
    </div>
  );
}
