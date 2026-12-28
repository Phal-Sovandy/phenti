const WELCOMED_KEY = 'phenti.welcomed';

/** True until the visitor has closed the welcome once in this browser. */
export function isFirstVisit() {
  try {
    return localStorage.getItem(WELCOMED_KEY) === null;
  } catch {
    return true; // storage is blocked, so there is no way to know
  }
}

export function rememberVisit() {
  try {
    localStorage.setItem(WELCOMED_KEY, 'yes');
  } catch {
    // Storage is blocked. The welcome will show again next time.
  }
}
