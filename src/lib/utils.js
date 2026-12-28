export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const randomBetween = (min, max) => min + Math.random() * (max - min);
export const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

/** Address of a file in /public that works in any folder. */
export const assetUrl = (path) => `${import.meta.env.BASE_URL}${path}`;

export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
