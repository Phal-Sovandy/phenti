import { useMemo } from 'react';
import { ILLUSTRATIONS } from '../../lib/illustrations.js';

export default function PlaceIllustration({ place }) {
  // The drawings are our own fixed strings (never visitor input), so setting them as HTML is safe.
  const html = useMemo(() => ({ __html: ILLUSTRATIONS[place.illustration]() }), [place.illustration]);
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
