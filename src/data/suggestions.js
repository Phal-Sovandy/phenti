/** Where suggestions go. See worker/README.md. Both values are public; the form is hidden while they are empty. */
const ONLINE = {
  url: 'https://phenti-suggestions.phenti-suggestions.workers.dev',
  siteKey: '0x4AAAAAAHGAufjnFk_FJpOM',
};

/** The backend on your own computer, with the test key of Turnstile that always passes. */
const LOCAL = { url: 'http://localhost:8787', siteKey: '1x00000000000000000000AA' };

export const SUGGESTIONS = import.meta.env.DEV ? LOCAL : ONLINE;
export const SUGGESTIONS_ON = Boolean(SUGGESTIONS.url && SUGGESTIONS.siteKey);

/** The texts of the form. A correction is made from the page of a place; the other two from the main button. */
export const SUGGESTION_KINDS = {
  place: { label: 'New place', field: 'Description', hint: 'What is it like, and why is it worth a visit?' },
  idea: { label: 'Idea', field: 'Your idea', hint: 'What would you like the map to do?' },
  correction: { label: 'Correction', field: 'What should change?', hint: 'What is wrong, and what should it say?' },
};
export const MAIN_KINDS = ['place', 'idea'];
