// The shape of the clouds. Used by the clouds themselves and by everything that flies through them.
uniform sampler2D uMask;     // red: how far outside Cambodia this point is
uniform sampler2D uClouds;   // red: light and shade, green: height
uniform sampler2D uNoise;    // red and green: two soft noises
uniform vec2 uResolution;    // pixels
uniform vec2 uCentre;        // middle of the screen, in map units
uniform vec2 uMapSize;       // map units
uniform float uScale;        // pixels per map unit
uniform float uTime;         // seconds
uniform float uOpen;         // 0: clouds everywhere, 1: Cambodia is clear


// Map units per second. Everything follows one wind, higher air faster.
const vec2 LOW_WIND = vec2(3.6, -1.0);
const vec2 HIGH_WIND = vec2(6.4, -2.6);

// Below 0 is inside Cambodia; the clouds get thick from about 40.
float distanceOutside(vec2 point) {
  vec2 uv = point / uMapSize;
  vec2 inside = step(vec2(0.002), uv) * step(uv, vec2(0.998));
  float stored = texture2D(uMask, clamp(uv, 0.002, 0.998)).r * 160.0 - 40.0;
  return mix(120.0, stored, inside.x * inside.y);
}

// Two sheets of cloud; the higher one shows. x: shade, y: height.
vec2 cloudAt(vec2 point) {
  // Broad, slow swirls bend the puffs, so their outlines keep changing.
  vec2 swirl = texture2D(uNoise, (point - LOW_WIND * 0.4 * uTime) / 2400.0 + vec2(0.0, uTime * 0.0022)).rg - 0.5;
  vec2 bent = point + swirl * 130.0;
  vec2 a = texture2D(uClouds, (bent - LOW_WIND * uTime) / 560.0).rg;
  vec2 b = texture2D(uClouds, (bent - HIGH_WIND * uTime).yx / 810.0 + vec2(0.37, 0.11)).rg;
  // Each sheet swells in some places and sinks in others: new puffs rise through old ones.
  float rise = texture2D(uNoise, (point - HIGH_WIND * uTime) / 1500.0 + vec2(uTime * 0.005, 0.4)).g - 0.5;
  a.g -= rise * 0.55;
  b.g += rise * 0.55 - 0.04;
  return vec2(mix(a.r, b.r, smoothstep(-0.10, 0.10, b.g - a.g)), max(a.g, b.g));
}

vec2 mapPointHere() {
  vec2 pixel = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  return uCentre + (pixel - uResolution * 0.5) / uScale;
}

float closingClouds() {
  return (1.0 - uOpen) * 190.0;
}

float densityFrom(float outside, float height) {
  return outside + (height - 0.55) * 62.0;
}

float coverFrom(float density) {
  return smoothstep(31.0, 54.0, density);
}
