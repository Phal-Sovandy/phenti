import { TRAVEL_ADVICE_NOTE } from '../../data/travelAdvice.js';
import { GITHUB } from '../../data/welcome.js';
import { useMapStore } from '../../store/useMapStore.js';
import styles from './Panel.module.css';

const Link = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

/** Keep the sources: the OpenStreetMap licence requires the credit. */
export default function AboutMap() {
  const openWelcome = useMapStore((state) => state.openWelcome);
  return (
    <article className={`${styles.text} ${styles.about}`}>
      <h2>About this map</h2>
      <p>
        PhenTi is Khmer for “map”: Cambodia, seen from above the clouds. Made by Phal Sovandy with Claude, out of
        boredom.
      </p>
      <button type="button" className={styles.linkButton} onClick={openWelcome}>
        Welcome and privacy
      </button>
      <p>
        Drag to move, scroll or pinch to zoom, and choose a temple or pin to read about it. Crowded places are spread
        out, and a dotted line leads to where each one really is. Neighbouring countries stay under the clouds.
      </p>

      <h3>Colours and dots</h3>
      <p>
        Each colour is a kind of place, as shown in the filter. Small dots are more places: zoom in or tap one to see
        it. The dots fade when you rest, and return when you move.
      </p>

      <h3>Saved places</h3>
      <p>
        Tap the bookmark on a place to save it, then use the bookmark in the filter to see only those. They are kept in
        this browser, on this device.
      </p>

      <h3>Before you travel</h3>
      <p>
        Land borders with Thailand have been closed and many governments advise against going within 50 km of that
        border. {TRAVEL_ADVICE_NOTE} In remote areas stay on used paths because of landmines.
      </p>

      <h3>Code and technical problems</h3>
      <p>
        PhenTi is open source: <Link href={GITHUB.code}>see the code on GitHub</Link>. If something on the site is
        broken, <Link href={GITHUB.bug}>report it there</Link>. You need a free GitHub account, and reports are public.
      </p>

      <h3>Sources</h3>
      <ul>
        <li>
          Texts about the places by Claude, an AI, from web searches and pages such as Wikipedia, UNESCO, travel guides
          and news. They may contain mistakes.
        </li>
        <li>
          Mountains from real elevation data at about 450 m detail, by Jonathan de Ferranti,{' '}
          <Link href="http://viewfinderpanoramas.org">Viewfinder Panoramas</Link>. Heights are exaggerated.
        </li>
        <li>
          Lakes and river banks © <Link href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</Link>;
          smaller rivers from the Greater Mekong river network shared by Hydroviet
        </li>
        <li>
          Outline from geoBoundaries and land cover guided by NASA Blue Marble. Borders are illustrative, and forests
          and fields are decorative.
        </li>
        <li>Photos from Wikimedia Commons, credited on each picture when you open a place</li>
        <li>
          Travel advice from <Link href="https://www.gov.uk/foreign-travel-advice/cambodia">GOV.UK</Link> and{' '}
          <Link href="https://travel.gc.ca/en/destinations/cambodia">Travel.gc.ca</Link>
        </li>
      </ul>
    </article>
  );
}
