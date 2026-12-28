/** Size of the map image in map units. Every place position uses these units. */
export const MAP_WIDTH = 1800;
export const MAP_HEIGHT = 1560;

/** The part of the map that must fit on the screen at the start: Cambodia itself. */
export const COUNTRY_BOUNDS = { left: 205, top: 165, right: 1605, bottom: 1330 };

/** Below this width the panel becomes a bottom sheet. Keep in step with the CSS media queries. */
export const PHONE_WIDTH = 760;
export const PANEL_WIDTH = { max: 440, share: 0.46 };
export const PHONE_PANEL_SHARE = 0.68;

/** The map picture is seen from this angle, so flying models are tilted by the same amount. */
export const VIEW_TILT = 0.576;
