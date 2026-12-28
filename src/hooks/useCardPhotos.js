import { useEffect, useState } from 'react';
import { PLACES } from '../data/places.js';
import { fetchCommonsPhotos } from '../lib/commons.js';

const CARD_PHOTO_WIDTH = 330;
const FILES_PER_REQUEST = 50; // the limit of Wikimedia Commons

/** The address of a small first photo for every place: { [id]: src }. Empty until they arrive. */
export function useCardPhotos() {
  const [photos, setPhotos] = useState({});

  useEffect(() => {
    let current = true;
    const withPhoto = PLACES.filter((place) => place.photos.length);
    for (let start = 0; start < withPhoto.length; start += FILES_PER_REQUEST) {
      const places = withPhoto.slice(start, start + FILES_PER_REQUEST);
      fetchCommonsPhotos(places.map((place) => place.photos[0]), CARD_PHOTO_WIDTH)
        .then((found) => {
          if (!current) return;
          const srcByFile = new Map(found.map(({ file, src }) => [file, src]));
          const entries = places.map(({ id, photos: [first] }) => [id, srcByFile.get(first.file)]);
          setPhotos((before) => ({ ...before, ...Object.fromEntries(entries) }));
        })
        .catch(() => {}); // the cards keep their coloured background
    }
    return () => {
      current = false;
    };
  }, []);

  return photos;
}
