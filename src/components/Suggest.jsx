import { useEffect, useRef, useState } from 'react';
import { findPlace } from '../data/places.js';
import { SUGGESTIONS, SUGGESTION_KINDS } from '../data/suggestions.js';
import { loadTurnstile, sendSuggestion } from '../lib/suggestions.js';
import { useMapStore } from '../store/useMapStore.js';
import IconButton from './IconButton.jsx';
import styles from './Suggest.module.css';

const LOAD_FAILED = 'The check that you are human did not load. An ad blocker may have stopped it.';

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
          size: 'flexible',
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

function Form({ place, onSent }) {
  const [kind, setKind] = useState(place ? 'correction' : 'place');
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
      await sendSuggestion({ kind, placeId: place?.id, name: fields.get('name'), message: fields.get('message'), token });
      onSent();
    } catch (problem) {
      setError(problem.message);
      setSending(false);
      // A proof works only once, so ask for a new one.
      setToken(null);
      setAttempt((before) => before + 1);
    }
  };

  return (
    <form className={styles.form} onSubmit={send}>
      <h2 id="suggest-title">Make a suggestion</h2>
      {place && <p className={styles.about}>About {place.name}</p>}
      <fieldset className={styles.kinds}>
        <legend>What is it?</legend>
        {SUGGESTION_KINDS.map((option) => (
          <label key={option.kind}>
            <input type="radio" name="kind" checked={option.kind === kind} onChange={() => setKind(option.kind)} />
            {option.label}
          </label>
        ))}
      </fieldset>
      <label className={styles.field}>
        Your message
        <textarea
          name="message"
          required
          minLength={5}
          maxLength={1000}
          rows={5}
          placeholder={SUGGESTION_KINDS.find((option) => option.kind === kind).hint}
        />
      </label>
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
      <p className={styles.note}>Only the maker of this map reads it. Please leave out private details.</p>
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

/** The suggestion form. suggestFor is null while closed, "map" for the whole map, or the id of a place. */
export default function Suggest() {
  const suggestFor = useMapStore((state) => state.suggestFor);
  const closeSuggest = useMapStore((state) => state.closeSuggest);
  const [sent, setSent] = useState(false);
  const dialog = useRef(null);
  const open = suggestFor !== null;

  useEffect(() => {
    if (open) dialog.current.showModal();
    else dialog.current.close();
  }, [open]);

  const close = () => {
    setSent(false);
    closeSuggest();
  };

  return (
    <dialog
      ref={dialog}
      className={styles.suggest}
      aria-labelledby="suggest-title"
      onClose={close}
      onKeyDown={(event) => event.key === 'Escape' && event.stopPropagation()} // keep an open place open
    >
      <IconButton icon="close" label="Close" className={styles.close} onClick={close} />
      {open && (sent ? <Thanks onClose={close} /> : <Form place={findPlace(suggestFor)} onSent={() => setSent(true)} />)}
    </dialog>
  );
}
