import { useEffect, useRef, useState } from 'react';
import { findPlace } from '../data/places.js';
import { ALL_PROVINCES } from '../data/provinces.js';
import { MAIN_KINDS, SUGGESTIONS, SUGGESTION_KINDS } from '../data/suggestions.js';
import { GITHUB } from '../data/welcome.js';
import { readMapsLocation } from '../lib/mapsLocation.js';
import { loadTurnstile, sendSuggestion } from '../lib/suggestions.js';
import { useMapStore } from '../store/useMapStore.js';
import IconButton from './IconButton.jsx';
import SuggestArt from './SuggestArt.jsx';
import styles from './Suggest.module.css';

const LOAD_FAILED = 'The check that you are human did not load. An ad blocker may have stopped it.';

/** The browser shows this text when the visitor presses Send with a location that does not work. */
const checkLocation = ({ target }) =>
  target.setCustomValidity(
    !target.value || readMapsLocation(target.value)
      ? ''
      : 'Paste a Google Maps link, or coordinates such as 11.5564, 104.9282.',
  );

/** Shows the Turnstile check. onToken gets the proof, or null when it runs out. */
function HumanCheck({ onToken, onFail }) {
  const box = useRef(null);
  useEffect(() => {
    let widget;
    let current = true;
    loadTurnstile()
      .then((turnstile) => {
        if (!current) return;
        widget = turnstile.render(box.current, {
          sitekey: SUGGESTIONS.siteKey,
          theme: 'light',
          size: window.matchMedia('(max-width: 369px)').matches ? 'compact' : 'flexible', // flexible needs 300 px
          callback: onToken,
          'expired-callback': () => onToken(null),
          'error-callback': () => onFail(LOAD_FAILED),
        });
      })
      .catch(() => current && onFail(LOAD_FAILED));
    return () => {
      current = false;
      if (widget) window.turnstile.remove(widget);
    };
  }, [onToken, onFail]);
  return <div ref={box} className={styles.check} />;
}

function Form({ place, kind, onKind, onSent }) {
  const [token, setToken] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const send = async (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSending(true);
    setError(null);
    try {
      await sendSuggestion({ ...Object.fromEntries(fields), kind, placeId: place?.id, token });
      onSent();
    } catch (problem) {
      setError(problem.message);
      setSending(false);
      // A proof works only once, so ask for a new one.
      setToken(null);
      setAttempt((before) => before + 1);
    }
  };

  const { field, hint } = SUGGESTION_KINDS[kind];
  return (
    <form className={styles.form} onSubmit={send}>
      <h2 id="suggest-title">{place ? 'Suggest a correction' : 'Make a suggestion'}</h2>
      {place && <p className={styles.about}>About {place.name}</p>}
      {!place && (
        <fieldset className={styles.kinds} aria-label="What is it?">
          {MAIN_KINDS.map((option) => (
            <label key={option}>
              <input type="radio" name="kind" checked={option === kind} onChange={() => onKind(option)} />
              {SUGGESTION_KINDS[option].label}
            </label>
          ))}
        </fieldset>
      )}
      {kind === 'place' && (
        <>
          <div className={styles.pair}>
            <label className={styles.field}>
              Name of the place
              <input name="newPlace" required maxLength={80} autoComplete="off" />
            </label>
            <label className={styles.field}>
              Province
              <select name="province" required defaultValue="">
                <option value="" disabled>
                  Choose
                </option>
                {ALL_PROVINCES.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          </div>
          <label className={styles.field}>
            Google Maps location
            <input
              name="location"
              required
              maxLength={1000}
              autoComplete="off"
              placeholder="Paste the link"
              onChange={checkLocation}
            />
          </label>
        </>
      )}
      <label className={`${styles.field} ${styles.message}`}>
        {field}
        <textarea
          name="message"
          required
          minLength={5}
          maxLength={1000}
          rows={3}
          placeholder={hint}
          aria-describedby="suggest-photos"
        />
      </label>
      <p id="suggest-photos" className={styles.photos}>
        Have photos? Put them on Google Drive, share them with “Anyone with the link”, and paste the link in your message.
      </p>
      <label className={styles.field}>
        <span>
          Your name <small>(optional)</small>
        </span>
        <input name="name" maxLength={60} autoComplete="name" />
      </label>
      <HumanCheck key={attempt} onToken={setToken} onFail={setError} />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <button type="submit" className={styles.send} disabled={sending || !token}>
        {sending ? 'Sending…' : 'Send'}
      </button>
      <p className={styles.note}>
        Only the maker of this map reads it. Please leave out private details. Is the site not working right?{' '}
        <a href={GITHUB.bug} target="_blank" rel="noopener noreferrer">
          Report it on GitHub
        </a>
      </p>
    </form>
  );
}

function Thanks({ onClose }) {
  const button = useRef(null);
  useEffect(() => button.current.focus(), []);
  return (
    <div className={`${styles.form} ${styles.thanks}`} role="status">
      <p className="khmer-title" lang="km">
        អរគុណ
      </p>
      <h2 id="suggest-title">Thank you!</h2>
      <p>Your suggestion has been sent.</p>
      <button ref={button} type="button" className={styles.send} onClick={onClose}>
        Back to the map
      </button>
    </div>
  );
}

/** The picture beside the form follows what the visitor chooses. */
function Content({ place, onClose }) {
  const [kind, setKind] = useState(place ? 'correction' : 'place');
  const [sent, setSent] = useState(false);
  return (
    <div className={styles.page}>
      <SuggestArt sign={sent ? 'sent' : kind} place={place} />
      {sent ? (
        <Thanks onClose={onClose} />
      ) : (
        <Form place={place} kind={kind} onKind={setKind} onSent={() => setSent(true)} />
      )}
    </div>
  );
}

/** The suggestion form. suggestFor is null while closed, "map" for the whole map, or the id of a place. */
export default function Suggest() {
  const suggestFor = useMapStore((state) => state.suggestFor);
  const closeSuggest = useMapStore((state) => state.closeSuggest);
  const dialog = useRef(null);
  const open = suggestFor !== null;

  useEffect(() => {
    if (open) dialog.current.showModal();
    else dialog.current.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className={styles.suggest}
      aria-labelledby="suggest-title"
      onClose={closeSuggest}
      onKeyDown={(event) => event.key === 'Escape' && event.stopPropagation()} // keep an open place open
    >
      <IconButton icon="close" label="Close" className={styles.close} onClick={closeSuggest} />
      {open && <Content place={findPlace(suggestFor)} onClose={closeSuggest} />}
    </dialog>
  );
}
