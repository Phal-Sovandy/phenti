import { PROVINCES, filterPlaces } from '../../lib/filterPlaces.js';
import { useMapStore } from '../../store/useMapStore.js';
import styles from './ProvinceFilter.module.css';

/** The browser's own menu, because it works well with keyboards, screen readers and phones. */
export default function ProvinceFilter() {
  const province = useMapStore((state) => state.province);
  const setProvince = useMapStore((state) => state.setProvince);
  const label = province === 'all' ? 'All provinces' : province;

  return (
    <div className={styles.province} data-active={province !== 'all' || undefined} title={label}>
      <svg className={styles.pin} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21c-1.5-4-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-5.5 8-7 12zM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
      </svg>
      <select aria-label="Province" value={province} onChange={(event) => setProvince(event.target.value)}>
        <option value="all">All provinces</option>
        {PROVINCES.map((name) => (
          <option key={name} value={name}>
            {name} ({filterPlaces('all', [], name).length})
          </option>
        ))}
      </select>
      <span className={styles.name} aria-hidden="true">
        {label}
      </span>
      <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  );
}
