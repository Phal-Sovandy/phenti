const LINK_MAX = 1000;
const GOOGLE = /^(www\.|maps\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/;

/**
 * Reads a location the way people paste it: a Google Maps link, the text of its Share button, or coordinates.
 * The form and the backend (worker/) both use this.
 *
 * @returns {string | null} a Google Maps address that is safe to open, or null
 */
export function readMapsLocation(text) {
  if (typeof text !== 'string') return null;
  const coordinates = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*$/.exec(text);
  if (coordinates) {
    const [latitude, longitude] = coordinates.slice(1).map(Number);
    const real = Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
    return real ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : null;
  }

  const link = /(?:https?:\/\/|\b(?:www\.|maps\.)?google\.|\bmaps\.app\.goo\.gl\/|\bgoo\.gl\/)\S+/i.exec(text)?.[0];
  if (!link || link.length > LINK_MAX) return null;
  let url;
  try {
    url = new URL(/^https?:/i.test(link) ? link : `https://${link}`);
  } catch {
    return null;
  }
  const { hostname, pathname } = url;
  const isMaps =
    (hostname === 'maps.app.goo.gl' && pathname.length > 1) ||
    (hostname === 'goo.gl' && pathname.startsWith('/maps/')) ||
    (GOOGLE.test(hostname) && (hostname.startsWith('maps.') || /^\/maps(\/|$)/.test(pathname)));
  if (!isMaps || url.username || url.port) return null;
  url.protocol = 'https:';
  return url.href;
}
