import { useEffect, useRef, useState } from 'react';
import { PLACES } from '../data/places.js';
import { SUGGESTIONS_ON } from '../data/suggestions.js';
import { AUTHOR, GITHUB, WELCOME_PHOTOS } from '../data/welcome.js';
import { fetchCommonsPhotos } from '../lib/commons.js';
import { assetUrl } from '../lib/utils.js';
import { useMapStore } from '../store/useMapStore.js';
import styles from './Welcome.module.css';

const STEPS = [Hello, Explore, GoodToKnow, MadeBy];

function Hello() {
  return (
    <>
      <p className={`khmer-title ${styles.khmer}`} lang="km">
        សួស្តី
      </p>
      <h2 id="welcome-title">Welcome to PhenTi</h2>
      <p>
        A map of Cambodia, seen from above the clouds. PhenTi is Khmer for “map”, and this one has {PLACES.length}{' '}
        temples, islands, forests and towns to find.
      </p>
    </>
  );
}

function Explore() {
  return (
    <>
      <h2 id="welcome-title">Look around</h2>
      <ul>
        <li>Drag to move, and scroll or pinch to zoom.</li>
        <li>Choose a temple, pin or dot to read about the place.</li>
        <li>Switch to Cards to scroll through all the places.</li>
        <li>Tap the bookmark to save the places you like.</li>
      </ul>
    </>
  );
}

function GoodToKnow() {
  return (
    <>
      <h2 id="welcome-title">Good to know</h2>
      <h3>Your privacy</h3>
      <p>
        No account, ads, cookies or tracking. Saved places stay in this browser. Photos come from Wikimedia Commons, so
        its servers see your visit, as this site’s host does. Outside links follow their own policies.
        {SUGGESTIONS_ON &&
          ' If you send a suggestion, Cloudflare checks that you are human and stores what you wrote, and the maker gets a copy in Telegram.'}
      </p>
      <h3>Before you travel</h3>
      <p>
        This is a hobby project, not an official guide. Times and seasons are estimates and borders are illustrative,
        so check important details and travel advice first.
      </p>
    </>
  );
}

function MadeBy() {
  return (
    <div className={styles.madeBy}>
      <h2 id="welcome-title">Made by</h2>
      <div className={styles.makers}>
        <a href={AUTHOR.url} target="_blank" rel="noopener noreferrer">
          <img src={assetUrl('credits/phal-sovandy.jpg')} alt="" width="104" height="104" />
          <strong>{AUTHOR.name}</strong>
          <span>{AUTHOR.handle}</span>
        </a>
        {/* The dashed path of the logo joins the two. */}
        <svg viewBox="0 0 90 40" aria-hidden="true">
          <path d="M4 20C16 40 28 36 34 22S50 2 60 14s16 14 26 4" />
        </svg>
        <a href="https://claude.com" target="_blank" rel="noopener noreferrer">
          <span className={styles.claude}>
            <img src={assetUrl('credits/claude.svg')} alt="" width="58" height="58" />
          </span>
          <strong>Claude</strong>
          <span>by Anthropic</span>
        </a>
      </div>
      <p>Out of boredom.</p>
      <p className={styles.github}>
        <a href={GITHUB.code} target="_blank" rel="noopener noreferrer">
          Code on GitHub
        </a>
        <a href={GITHUB.bug} target="_blank" rel="noopener noreferrer">
          Report a technical problem
        </a>
      </p>
    </div>
  );
}

function Photo({ photo, step }) {
  return (
    <div className={styles.photo}>
      {photo && <img crossOrigin="anonymous" key={step} className={styles.picture} src={photo.src} alt={photo.caption} />}
      <img className={styles.logo} src={assetUrl('logo.svg')} alt="" />
      {photo && (
        <p>
          {photo.caption}
          <a href={photo.pageUrl} target="_blank" rel="noopener noreferrer">
            {photo.author}
            {photo.licence && `, ${photo.licence}`}
          </a>
        </p>
      )}
    </div>
  );
}

function Steps({ onClose }) {
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState([]);
  const Content = STEPS[step];
  const last = step === STEPS.length - 1;

  useEffect(() => {
    let current = true;
    fetchCommonsPhotos(WELCOME_PHOTOS)
      .then((found) => {
        if (!current) return;
        // So the next steps appear at once.
        for (const { src } of found) Object.assign(new Image(), { crossOrigin: 'anonymous', src });
        setPhotos(found);
      })
      .catch(() => {}); // the logo stays on its green background
    return () => {
      current = false;
    };
  }, []);

  return (
    <div className={styles.page}>
      {!last && <Photo step={step} photo={photos.find(({ file }) => file === WELCOME_PHOTOS[step].file)} />}
      <div className={styles.side}>
        <div key={step} className={styles.text} aria-live="polite">
          <Content />
        </div>
        <div className={styles.end}>
          <button type="button" className={styles.quiet} onClick={step ? () => setStep(step - 1) : onClose}>
            {step ? 'Back' : 'Skip'}
          </button>
          <span className={styles.progress} role="img" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
            {STEPS.map((_, index) => (
              <i key={index} data-current={index === step || undefined} />
            ))}
          </span>
          <button type="button" data-next className={styles.next} onClick={last ? onClose : () => setStep(step + 1)}>
            {last ? 'Explore' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Greets a new visitor. The About page opens it again. */
export default function Welcome() {
  const open = useMapStore((state) => state.welcomeOpen);
  const closeWelcome = useMapStore((state) => state.closeWelcome);
  const dialog = useRef(null);

  useEffect(() => {
    if (open) {
      dialog.current.showModal();
      dialog.current.querySelector('[data-next]').focus();
    } else dialog.current.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className={styles.welcome}
      aria-labelledby="welcome-title"
      onClose={closeWelcome}
      onClick={(event) => event.target === dialog.current && closeWelcome()}
      onKeyDown={(event) => event.key === 'Escape' && event.stopPropagation()} // keep an open place open
    >
      {open && <Steps onClose={closeWelcome} />}
    </dialog>
  );
}
