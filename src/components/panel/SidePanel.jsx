import { useEffect, useRef, useState } from 'react';
import { findPlace } from '../../data/places.js';
import { useMapStore } from '../../store/useMapStore.js';
import IconButton from '../IconButton.jsx';
import AboutMap from './AboutMap.jsx';
import PlaceDetails from './PlaceDetails.jsx';
import styles from './SidePanel.module.css';

const ABOUT = 'about';

/** Slides in from the right, or from the bottom on phones. */
export default function SidePanel() {
  const { selectedId, aboutOpen, closePanel } = useMapStore();
  const content = aboutOpen ? ABOUT : selectedId;
  const [lastContent, setLastContent] = useState(content);
  const panel = useRef(null);

  // Keep the last page while the panel slides out.
  if (content && content !== lastContent) setLastContent(content);
  const shown = content ?? lastContent;

  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [content]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closePanel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closePanel]);

  return (
    <aside ref={panel} className={styles.panel} data-open={Boolean(content) || undefined} aria-label="Details">
      <IconButton icon="close" label="Close" className={styles.close} onClick={closePanel} />
      {shown === ABOUT && <AboutMap />}
      {shown && shown !== ABOUT && <PlaceDetails key={shown} place={findPlace(shown)} />}
    </aside>
  );
}
