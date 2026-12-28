import { COUNTRY_BOUNDS, PANEL_WIDTH, PHONE_PANEL_SHARE, PHONE_WIDTH } from './constants.js';
import { clamp, prefersReducedMotion } from './utils.js';

const MIN_ZOOM = 1; // 1 shows the whole country
const MAX_ZOOM = 10;
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Where the map is looking: the centre (x, y) in map units and the scale in pixels per unit.
 * It changes many times a second, so it is a plain object with listeners, not React state.
 */
export class MapView {
  x = 900;
  y = 760;
  scale = 0.5;
  fitScale = 0.5;
  width = 0;
  height = 0;
  panelOpen = false;

  #listeners = new Set();
  #flight = null;
  #focus = null; // the open place, kept so that resizing can return to it

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #changed() {
    this.#listeners.forEach((listener) => listener(this));
  }

  get isPhone() {
    return this.width <= PHONE_WIDTH;
  }

  /** Map units to pixels on the screen. */
  toScreen(x, y) {
    return [this.width / 2 + (x - this.x) * this.scale, this.height / 2 + (y - this.y) * this.scale];
  }

  resize(width, height) {
    if (!width || !height) return;
    const first = !this.width;
    const wasShowingAll = first || Math.abs(this.scale / this.fitScale - 1) < 0.02;
    this.width = width;
    this.height = height;
    const all = this.#wholeCountry();
    this.fitScale = all.scale;
    if (first && this.#focus) Object.assign(this, this.#closeUp(this.#focus)); // opened from a shared link
    else if (wasShowingAll) Object.assign(this, all);
    this.#changed();
  }

  panBy(dx, dy) {
    this.#stopFlight();
    this.#moveTo(this.x - dx / this.scale, this.y - dy / this.scale, this.scale);
  }

  /** Zooms while the point under (px, py) stays where it is. */
  zoomAt(factor, px = this.width / 2, py = this.height / 2) {
    this.#stopFlight();
    const scale = this.#limitScale(this.scale * factor);
    const offsetX = px - this.width / 2;
    const offsetY = py - this.height / 2;
    this.#moveTo(
      this.x + offsetX / this.scale - offsetX / scale,
      this.y + offsetY / this.scale - offsetY / scale,
      scale,
    );
  }

  showAll() {
    this.#focus = null;
    this.flyTo(this.#wholeCountry());
  }

  /** Shows a group of points, such as the places of one province, with some land around them. */
  showArea(points) {
    this.#focus = null;
    const [xs, ys] = [0, 1].map((axis) => points.map((point) => point[axis]));
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const scale = clamp(this.#scaleToFit(right - left, bottom - top) * 0.7, this.fitScale * 1.5, this.fitScale * 4);
    this.flyTo({ ...this.#centred((left + right) / 2, (top + bottom) / 2, scale), scale });
  }

  focusOn(point) {
    this.#focus = point;
    this.flyTo(this.#closeUp(point));
  }

  flyTo(target, duration = 900) {
    this.#stopFlight();
    if (!this.width) return; // resize() will place the map
    if (prefersReducedMotion()) {
      Object.assign(this, target);
      this.#changed();
      return;
    }
    const from = { x: this.x, y: this.y, scale: this.scale };
    const start = performance.now();
    const step = (now) => {
      const time = clamp((now - start) / duration, 0, 1);
      const eased = easeInOut(time);
      this.scale = from.scale * (target.scale / from.scale) ** eased;
      // Moving in step with 1/scale keeps the path straight on the screen while zooming.
      const progress =
        Math.abs(target.scale - from.scale) < 1e-4
          ? eased
          : (1 / from.scale - 1 / this.scale) / (1 / from.scale - 1 / target.scale);
      this.x = from.x + (target.x - from.x) * progress;
      this.y = from.y + (target.y - from.y) * progress;
      this.#flight = time < 1 ? requestAnimationFrame(step) : null;
      this.#changed();
    };
    this.#flight = requestAnimationFrame(step);
  }

  #stopFlight() {
    if (this.#flight) cancelAnimationFrame(this.#flight);
    this.#flight = null;
  }

  #limitScale(scale) {
    // An open panel leaves less room, so the whole country may already be smaller than fitScale.
    const smallest = Math.min(this.fitScale * MIN_ZOOM, this.scale);
    return clamp(scale, smallest, this.fitScale * MAX_ZOOM);
  }

  #moveTo(x, y, scale) {
    this.x = clamp(x, 90, 1710);
    this.y = clamp(y, 90, 1470);
    this.scale = this.#limitScale(scale);
    this.#changed();
  }

  /** Space covered by the title, the buttons and the open panel. */
  #margins() {
    const phone = this.isPhone;
    const panel = Math.min(PANEL_WIDTH.max, this.width * PANEL_WIDTH.share);
    return {
      left: 16,
      right: 16 + (this.panelOpen && !phone ? panel : 0),
      top: phone ? 80 : 90,
      bottom: phone && this.panelOpen ? this.height * PHONE_PANEL_SHARE + 8 : phone ? 86 : 98,
    };
  }

  /** The view centre that puts (x, y) in the middle of the uncovered space. */
  #centred(x, y, scale) {
    const m = this.#margins();
    return { x: x - (m.left - m.right) / 2 / scale, y: y - (m.top - m.bottom) / 2 / scale };
  }

  /** The largest scale at which an area of this size fits the uncovered space. */
  #scaleToFit(width, height) {
    const m = this.#margins();
    return Math.min((this.width - m.left - m.right) / width, (this.height - m.top - m.bottom) / height);
  }

  #closeUp([x, y]) {
    const scale = clamp(this.scale, this.fitScale * 2.6, this.fitScale * 7);
    return { ...this.#centred(x, y, scale), scale };
  }

  #wholeCountry() {
    const { left, top, right, bottom } = COUNTRY_BOUNDS;
    const scale = this.#scaleToFit(right - left, bottom - top);
    return { ...this.#centred((left + right) / 2, (top + bottom) / 2, scale), scale };
  }
}

/** The one view that the map, the markers and the flyers share. */
export const mapView = new MapView();
