import { useEffect, useState } from 'react';
import { fetchCommonsPhotos } from '../lib/commons.js';

const cache = new Map();

/** @returns {{ status: 'loading' | 'ready' | 'failed', photos: object[] }} */
export function useCommonsPhotos(place) {
  const [result, setResult] = useState({ id: null, status: 'loading', photos: [] });

  useEffect(() => {
    let current = true;
    if (!cache.has(place.id)) cache.set(place.id, fetchCommonsPhotos(place.photos));
    cache
      .get(place.id)
      .then((photos) => {
        if (current) setResult({ id: place.id, status: photos.length ? 'ready' : 'failed', photos });
      })
      .catch(() => {
        cache.delete(place.id); // so that the next visit tries again
        if (current) setResult({ id: place.id, status: 'failed', photos: [] });
      });
    return () => {
      current = false;
    };
  }, [place]);

  return result.id === place.id ? result : { status: 'loading', photos: [] };
}
