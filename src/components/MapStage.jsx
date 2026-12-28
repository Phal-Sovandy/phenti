import { useEffect, useRef } from 'react';
import { useMapGestures } from '../hooks/useMapGestures.js';
import { mapView } from '../lib/mapView.js';
import { prefersReducedMotion } from '../lib/utils.js';
import FlyersCanvas from './flyers/FlyersCanvas.jsx';
import MapCanvas from './map/MapCanvas.jsx';
import MarkerLayer from './markers/MarkerLayer.jsx';
import styles from './MapStage.module.css';

/** The full-screen map. From bottom to top: land and clouds, markers, birds and planes. */
export default function MapStage() {
  const ref = useRef(null);
  useMapGestures(ref);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      mapView.resize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={ref} className={styles.stage} aria-label="Map of Cambodia with places to visit">
      <div className={styles.layer}>
        <MapCanvas />
      </div>
      <MarkerLayer />
      {!prefersReducedMotion() && (
        <div className={`${styles.layer} ${styles.sky}`} aria-hidden="true">
          <FlyersCanvas />
        </div>
      )}
    </main>
  );
}
