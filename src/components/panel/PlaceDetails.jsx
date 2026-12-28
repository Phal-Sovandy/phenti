import { CATEGORIES } from '../../data/categories.js';
import { PLACES } from '../../data/places.js';
import { SUGGESTIONS_ON } from '../../data/suggestions.js';
import { useCommonsPhotos } from '../../hooks/useCommonsPhotos.js';
import { commonsPageUrl } from '../../lib/commons.js';
import { useMapStore } from '../../store/useMapStore.js';
import CategoryIcon from '../CategoryIcon.jsx';
import Gallery from './Gallery.jsx';
import styles from './Panel.module.css';

const nextPlace = (place) => PLACES[(PLACES.indexOf(place) + 1) % PLACES.length];

const provinceName = (province) => (province === 'Phnom Penh' ? province : `${province} Province`);

function Facts({ place }) {
  const [longitude, latitude] = place.coordinates;
  const facts = [
    ['Time needed', place.duration],
    ['Best time', place.bestTime],
    ['Getting there', place.gettingThere],
    ['Location', `${latitude.toFixed(3)}° N, ${longitude.toFixed(3)}° E`],
  ];
  return (
    <dl className={styles.facts}>
      {facts
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function PhotoLinks({ photos }) {
  return (
    <>
      <h3>Photos on Wikimedia Commons</h3>
      <ul className={styles.photoLinks}>
        {photos.map(({ file, caption }) => (
          <li key={file}>
            <a href={commonsPageUrl(file)} target="_blank" rel="noopener noreferrer">
              {caption}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Keep this true: change it when the way the texts are made changes. */
function AiNote() {
  return (
    <aside className={styles.aiNote}>
      <strong>Written with AI</strong>
      <p>
        Claude, an AI, searched the web, read pages such as Wikipedia, UNESCO, travel guides and news, and summed them
        up here. Not every detail was checked by a person, and times and seasons are estimates, so mistakes are possible.
      </p>
    </aside>
  );
}

function SaveButton({ place }) {
  const saved = useMapStore((state) => state.savedIds.includes(place.id));
  const toggleSaved = useMapStore((state) => state.toggleSaved);
  return (
    <button
      type="button"
      className={styles.save}
      aria-pressed={saved}
      aria-label="Save this place"
      title={saved ? 'Remove from saved' : 'Save this place'}
      onClick={() => toggleSaved(place.id)}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z" />
      </svg>
    </button>
  );
}

export default function PlaceDetails({ place }) {
  const selectPlace = useMapStore((state) => state.selectPlace);
  const openSuggest = useMapStore((state) => state.openSuggest);
  const { status, photos } = useCommonsPhotos(place);
  const next = nextPlace(place);
  const { single, color } = CATEGORIES[place.category];
  const [longitude, latitude] = place.coordinates;

  return (
    <article style={{ '--category': color }}>
      <Gallery key={status} place={place} photos={photos}>
        <header className={styles.title}>
          <p className={`khmer-title ${styles.khmerName}`} lang="km">
            {place.khmerName}
          </p>
          <h2>{place.name}</h2>
        </header>
      </Gallery>
      <div className="krama" aria-hidden="true" />
      <div className={styles.text}>
        <p className={styles.where}>{provinceName(place.province)}</p>
        <ul className={styles.tags}>
          <li className={styles.category}>
            <CategoryIcon category={place.category} cutout={color} size={15} />
            {single}
          </li>
          {place.unescoYear && <li>UNESCO World Heritage, {place.unescoYear}</li>}
        </ul>
        {place.warning && (
          <div className={styles.warning} role="note">
            <strong>{place.warning.title}</strong>
            {place.warning.text}
          </div>
        )}
        <p>{place.description}</p>

        <h3>Don’t miss</h3>
        <ul className={styles.highlights}>
          {place.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>

        <h3>Plan your visit</h3>
        <Facts place={place} />
        {status === 'failed' && <PhotoLinks photos={place.photos} />}
        {SUGGESTIONS_ON && (
          <button type="button" className={styles.report} onClick={() => openSuggest(place.id)}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M5 21V4M5 4h13l-3 4.500 3 4.500H5" />
            </svg>
            Report something wrong
          </button>
        )}
        <AiNote />
      </div>
      <div className={styles.actions}>
        <a
          className={styles.primary}
          href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Google Maps
        </a>
        <SaveButton place={place} />
        <button type="button" onClick={() => selectPlace(next.id)}>
          <small>Next place</small>
          <span>{next.name}</span>
        </button>
      </div>
    </article>
  );
}
