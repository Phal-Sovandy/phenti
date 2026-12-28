import { CATEGORIES } from '../../data/categories.js';
import { filterPlaces } from '../../lib/filterPlaces.js';
import { useMapStore } from '../../store/useMapStore.js';
import CategoryIcon from '../CategoryIcon.jsx';
import styles from './CategoryFilter.module.css';

const ALL = ['all', { label: 'All' }];
const SAVED = ['saved', { label: 'Saved', color: 'var(--saved)' }];

export default function CategoryFilter() {
  const category = useMapStore((state) => state.category);
  const province = useMapStore((state) => state.province);
  const setCategory = useMapStore((state) => state.setCategory);
  const savedIds = useMapStore((state) => state.savedIds);
  const options = [ALL, ...(savedIds.length ? [SAVED] : []), ...Object.entries(CATEGORIES)];
  const countPlaces = (key) => filterPlaces(key, savedIds, province).length;

  return (
    <div className={styles.filter} role="group" aria-label="Filter places">
      {options.map(([key, { label, color }]) => (
        <button
          key={key}
          data-filter={key}
          type="button"
          style={{ '--category': color }}
          title={label}
          aria-label={`${label}, ${countPlaces(key)} places`}
          aria-pressed={key === category}
          disabled={!countPlaces(key)}
          onClick={() => setCategory(key)}
        >
          {color && (
            <span className={styles.icon}>
              <CategoryIcon category={key} cutout={color} size={15} />
            </span>
          )}
          <span className={styles.name}>{label}</span>
          <span className={styles.count}>{countPlaces(key)}</span>
        </button>
      ))}
    </div>
  );
}
