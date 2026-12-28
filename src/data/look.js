/** The mood of the map: colour grading, clouds and particles. 0 turns an effect off. */
export const LOOK = {
  contrast: 0.45, // 0 to 1: deeper shadows, brighter highlights
  vibrance: 0.12, // strengthens dull colours more than strong ones
  toning: 1, // golden highlights and blue-green shadows
  sunlight: 0.2, // warm glow from the upper left
  vignette: 0.2, // darker corners
  cloudSpeed: 1, // 2 is twice as fast
  smoke: 1, // curling smoke around the clouds and thin veils over the land
  glints: 0.85, // sun sparkling on lakes, rivers and the sea
  motes: 150, // golden specks in the air on a 1440 x 900 screen
};
