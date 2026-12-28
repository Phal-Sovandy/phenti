import { selectPanelOpen, useMapStore } from '../../store/useMapStore.js';
import styles from './ViewSwitch.module.css';

const VIEWS = [
  { view: 'map', label: 'Map', path: 'M9 4L3 6.5v13L9 17l6 3 6-2.5v-13L15 7zM9 4v13M15 7v13' },
  { view: 'cards', label: 'Cards', path: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
];

export default function ViewSwitch() {
  const current = useMapStore((state) => state.view);
  const setView = useMapStore((state) => state.setView);
  const panelOpen = useMapStore(selectPanelOpen);
  return (
    <div className={styles.switch} role="group" aria-label="View" data-panel-open={panelOpen || undefined}>
      {VIEWS.map(({ view, label, path }) => (
        <button key={view} type="button" aria-pressed={view === current} onClick={() => setView(view)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={path} />
          </svg>
          {label}
        </button>
      ))}
    </div>
  );
}
