import { SUGGESTIONS_ON } from '../../data/suggestions.js';
import { mapView } from '../../lib/mapView.js';
import { selectPanelOpen, useMapStore } from '../../store/useMapStore.js';
import IconButton from '../IconButton.jsx';
import styles from './ZoomControls.module.css';

const STEP = 1.5;

export default function ZoomControls() {
  const openAbout = useMapStore((state) => state.openAbout);
  const openSuggest = useMapStore((state) => state.openSuggest);
  const onMap = useMapStore((state) => state.view === 'map');
  const panelOpen = useMapStore(selectPanelOpen);
  return (
    <div className={styles.controls} data-panel-open={panelOpen || undefined}>
      {onMap && (
        <>
          <IconButton icon="plus" label="Zoom in" onClick={() => mapView.zoomAt(STEP)} />
          <IconButton icon="minus" label="Zoom out" onClick={() => mapView.zoomAt(1 / STEP)} />
          <IconButton icon="fit" label="Show all of Cambodia" onClick={() => mapView.showAll()} />
        </>
      )}
      {SUGGESTIONS_ON && <IconButton icon="message" label="Make a suggestion" onClick={() => openSuggest()} />}
      <IconButton icon="info" label="About this map" onClick={openAbout} />
    </div>
  );
}
