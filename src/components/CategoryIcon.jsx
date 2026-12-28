const LINE = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' };

/** "cutout" is the colour behind the icon, used for details inside solid shapes. */
const SHAPES = {
  saved: () => <path fill="currentColor" d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z" />,
  temple: (cutout) => (
    <>
      <path
        fill="currentColor"
        d="M12 2l1.2 3 1.6 2.4-.5 1.6h1.9l.8 3h-1v2h3l1 3h-1v4H5v-4H4l1-3h3v-2H7l.8-3h1.9l-.5-1.6L10.8 5z"
      />
      <path fill={cutout} d="M10.5 21v-3.5h3V21z" />
    </>
  ),
  nature: (cutout) => (
    <>
      <path fill="currentColor" d="M5 20C4 10 10 4 20 4c0 10-5 15-12 14" />
      <path fill="none" stroke={cutout} strokeWidth="1.6" d="M5 21C7 15 10 12 15 9" />
    </>
  ),
  coast: () => <path {...LINE} strokeWidth="2.6" d="M2 9c3-3 5-3 7 0s5 3 7 0 4-3 6-1M2 15c3-3 5-3 7 0s5 3 7 0 4-3 6-1" />,
  town: () => (
    <path {...LINE} strokeWidth="2.2" d="M12 2v4M4 12c3 0 6-2 8-6 2 4 5 6 8 6M5 14h14M7 14v7M17 14v7M12 14v7M4 21h16" />
  ),
};

export default function CategoryIcon({ category, cutout, size = 19 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {SHAPES[category](cutout)}
    </svg>
  );
}
