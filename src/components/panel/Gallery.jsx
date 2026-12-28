import { useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/utils.js';
import IconButton from '../IconButton.jsx';
import PlaceIllustration from './PlaceIllustration.jsx';
import styles from './Gallery.module.css';

function Photo({ photo, placeName }) {
  return (
    <figure>
      <img crossOrigin="anonymous" src={photo.src} alt={`${photo.caption}, ${placeName}`} />
      <figcaption>
        {photo.caption}
        <small>
          <a href={photo.pageUrl} target="_blank" rel="noopener noreferrer">
            {[photo.author, photo.licence].filter(Boolean).join(', ')}
          </a>
        </small>
      </figcaption>
    </figure>
  );
}

/** Photos to swipe through. Shows a drawing until there are photos. */
export default function Gallery({ place, photos, children }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  // The drawing stands in for photos that we may not be allowed to use, and for all of them until they arrive.
  const withDrawing = place.showIllustration || !photos.length;
  const count = photos.length + (withDrawing ? 1 : 0);

  const show = (target) => {
    const left = ((target + count) % count) * track.current.clientWidth;
    track.current.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const handleKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || count < 2) return;
    event.preventDefault();
    show(index + step);
  };

  const handleScroll = ({ currentTarget }) => setIndex(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth));

  return (
    <div className={styles.gallery}>
      <div ref={track} className={styles.track} tabIndex={0} role="group" aria-label="Gallery" onScroll={handleScroll} onKeyDown={handleKeyDown}>
        {photos.map((photo) => (
          <Photo key={photo.file} photo={photo} placeName={place.name} />
        ))}
        {withDrawing && (
          <figure>
            <PlaceIllustration place={place} />
            <figcaption>Illustration</figcaption>
          </figure>
        )}
      </div>
      {children}
      {count > 1 && (
        <>
          <IconButton icon="previous" label="Previous picture" className={styles.previous} onClick={() => show(index - 1)} />
          <IconButton icon="next" label="Next picture" className={styles.next} onClick={() => show(index + 1)} />
          <span className={styles.count}>
            {index + 1} / {count}
          </span>
        </>
      )}
    </div>
  );
}
