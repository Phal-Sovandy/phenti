import { CATEGORIES } from '../data/categories.js';
import { MAP_HEIGHT, MAP_WIDTH } from '../lib/constants.js';
import { assetUrl } from '../lib/utils.js';
import { visibleTiles } from '../lib/visibleTiles.js';
import styles from './SuggestArt.module.css';

const SCALE = 1.5; // screen pixels per map unit
const SHARP_AREA = { width: 440, height: 660 };
const LAKE = [742, 640]; // shown when the suggestion is not about one place

/** What the big pin shows: drawn in a 24 x 24 box. */
const SIGNS = {
  place: { color: 'var(--nature)', path: 'M12 5v14M5 12h14' },
  correction: { color: 'var(--town)', path: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3' },
  idea: { color: 'var(--saved)', path: 'M9 17c0-2-3-3.500-3-7a6 6 0 0 1 12 0c0 3.500-3 5-3 7zM10 20.500h4' },
  sent: { color: 'var(--accent)', path: 'M5 12.500l4.500 4.500L19 7' },
};

/** A piece of the real map with a pin on it. "sign" is a kind of suggestion, or "sent". */
export default function SuggestArt({ sign, place }) {
  const [x, y] = place?.map ?? LAKE;
  const { path } = SIGNS[sign];
  const color = place && sign !== 'sent' ? CATEGORIES[place.category].color : SIGNS[sign].color;
  const box = (left, top, width, height) => ({
    left: (left - x) * SCALE,
    top: (top - y) * SCALE,
    width: width * SCALE,
    height: height * SCALE,
  });

  return (
    <div className={styles.art} aria-hidden="true">
      <div className={styles.map}>
        <img src={assetUrl('map/0.webp')} alt="" style={box(0, 0, MAP_WIDTH, MAP_HEIGHT)} />
        {visibleTiles({ x, y, scale: SCALE, ...SHARP_AREA }, window.devicePixelRatio).map(({ key, ...tile }) => (
          <img
            key={key}
            src={assetUrl(`map/${key}.webp`)}
            alt=""
            style={box(tile.x - tile.width / 2, tile.y - tile.height / 2, tile.width, tile.height)}
          />
        ))}
        {/* The dashed path of the logo leads to the pin. */}
        <svg className={styles.path} viewBox="-150 0 150 150">
          <path d="M-128 128C-96 158-70 128-74 96S-34 50-20 66-8 24 0 4" />
          <circle cx="-128" cy="128" r="7" />
        </svg>
        <svg key={sign} className={styles.pin} viewBox="0 0 44 52" style={{ '--pin': color }}>
          <path className={styles.shape} d="M22 50C18 41 5 34 5 20a17 17 0 0 1 34 0c0 14-13 21-17 30z" />
          <path className={styles.sign} d={path} transform="translate(11.200 9.200) scale(.9)" />
        </svg>
      </div>
      <img className={styles.logo} src={assetUrl('logo.svg')} alt="" />
      <p>{place ? place.name : 'Help this map grow'}</p>
    </div>
  );
}
