/**
 * Boats and ships that appear on the water after zooming in.
 *
 * size   length on screen, in pixels, when boats first appear; they grow with the zoom
 * speed  [slowest, fastest], in boat lengths a second
 * waters 'river', 'lake', 'sea' (near the coast) or 'openSea'
 * agility how sharply it turns; 1 if left out
 */
export const FLEET = {
  showFrom: 2, // how far to zoom in: 1 is the whole country
  max: 16,
  spacing: 125, // pixels between boats when they appear; smaller means busier water
};

export const BOATS = {
  fishing: { size: 27, speed: [0.3, 0.5], waters: ['sea', 'openSea'] },
  ferry: { size: 31, speed: [0.7, 1], waters: ['sea', 'openSea'] },
  longtail: { size: 23, speed: [0.45, 0.8], waters: ['sea', 'lake', 'river'] },
  houseboat: { size: 25, speed: [0.14, 0.24], waters: ['lake'] },
  cargo: { size: 74, speed: [0.1, 0.15], waters: ['openSea'], agility: 0.3 },
  tanker: { size: 68, speed: [0.09, 0.13], waters: ['openSea'], agility: 0.3 },
  cruise: { size: 70, speed: [0.13, 0.18], waters: ['openSea'], agility: 0.35 },
};
