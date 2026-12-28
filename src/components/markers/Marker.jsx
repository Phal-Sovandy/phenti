import { CATEGORIES } from '../../data/categories.js';
import { assetUrl } from '../../lib/utils.js';
import { useMapStore } from '../../store/useMapStore.js';
import CategoryIcon from '../CategoryIcon.jsx';
import styles from './Marker.module.css';

function Pin({ category }) {
  return (
    <svg viewBox="0 0 44 52" className={styles.pinShape} aria-hidden="true">
      <path d="M22 50C18 41 5 34 5 20a17 17 0 0 1 34 0c0 14-13 21-17 30z" />
      <g transform="translate(11 9) scale(.92)">
        <CategoryIcon category={category} cutout="var(--pin)" size={24} />
      </g>
    </svg>
  );
}

export default function Marker({ place, selected }) {
  const selectPlace = useMapStore((state) => state.selectPlace);
  return (
    <button
      type="button"
      className={place.hasModel ? styles.model : styles.pin}
      style={{ '--pin': CATEGORIES[place.category].color }}
      data-marker={place.id}
      data-selected={selected || undefined}
      aria-label={place.name}
      onClick={() => selectPlace(place.id)}
    >
      {place.hasModel ? (
        <img src={assetUrl(`monuments/${place.id}.webp`)} alt="" draggable="false" />
      ) : (
        <Pin category={place.category} />
      )}
      <b data-label className={styles.label}>
        {place.name}
      </b>
    </button>
  );
}
