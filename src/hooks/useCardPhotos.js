import { useEffect, useState } from 'react';
import { PLACES } from '../data/places.js';
import { fetchCommonsPhotos } from '../lib/commons.js';

const FILES_PER_REQUEST = 50; // the limit of Wikimedia Commons
const known = {}; // what was found before, by width, so that opening the cards again is instant

/** The address of a small first photo for every place: { [id]: src }. Empty until they arrive. */
export function useCardPhotos(width) {
  const [photos, setPhotos] = useState(known[width] ?? {});

  useEffect(() => {
    let current = true;
    const withPhoto = PLACES.filter((place) => place.photos.length && !known[width]?.[place.id]);
    for (let start = 0; start < withPhoto.length; start += FILES_PER_REQUEST) {
      const places = withPhoto.slice(start, start + FILES_PER_REQUEST);
      fetchCommonsPhotos(places.map((place) => place.photos[0]), width)
        .then((found) => {
          const srcByFile = new Map(found.map(({ file, src }) => [file, src]));
          const entries = places.map(({ id, photos: [first] }) => [id, srcByFile.get(first.file)]);
          known[width] = { ...known[width], ...Object.fromEntries(entries) };
          if (current) setPhotos(known[width]);
        })
        .catch(() => {}); // the cards keep their coloured background
    }
    return () => {
      current = false;
    };
  }, [width]);

  return photos;
}
