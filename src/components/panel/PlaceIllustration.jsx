import { useId, useMemo } from 'react';
import { ILLUSTRATIONS } from '../../lib/illustrations.js';

export default function PlaceIllustration({ place }) {
  const id = useId(); // several drawings can be on the page, and each needs its own sky
  // The drawings are our own fixed strings (never visitor input), so setting them as HTML is safe.
  const html = useMemo(() => ({ __html: ILLUSTRATIONS[place.illustration]().replaceAll('"sk"', `"${id}"`).replaceAll('#sk', `#${id}`) }), [place.illustration, id]);
  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Illustration of ${place.name}`}
      dangerouslySetInnerHTML={html}
    />
  );
}
