// Works on finished screen colours (sRGB), after Three.js has converted them.
varying vec2 vMapPoint;
uniform float uTime;
uniform float uScale;
uniform float uContrast;
uniform float uVibrance;
uniform float uToning;
uniform float uGlints;

float brightness(vec3 color) {
  return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

vec3 random3(vec2 cell) {
  vec3 p = fract(cell.xyx * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yzz) * p.zyx);
}

// One small twinkling star in each grid cell. The grid follows the zoom in steps of two,
// so the stars stay on their spot on the map and keep about the same spacing on screen.
float glintsAt(vec2 point) {
  float cellSize = 30.0 / exp2(floor(log2(uScale)));
  vec2 grid = point / cellSize;
  vec3 random = random3(floor(grid));
  vec2 offset = (fract(grid) - 0.2 - random.xy * 0.6) * cellSize * uScale; // pixels
  float twinkle = pow(0.5 + 0.5 * sin(uTime * (0.7 + random.z) + random.x * 40.0), 14.0);
  float core = exp(-dot(offset, offset) * 0.16);
  float rays = exp(-abs(offset.x) * 0.22 - abs(offset.y) * 1.3) + 0.5 * exp(-abs(offset.y) * 0.40 - abs(offset.x) * 1.6);
  return (core + rays * 0.6) * twinkle;
}

// Broad bands of light that wander over the water.
float swell(vec2 point) {
  vec2 p = point * 0.055;
  p += 1.3 * sin(p.yx * 0.8 + uTime * vec2(0.17, -0.13));
  return sin(p.x * 1.3 + p.y * 0.8 + uTime * 0.4) * sin(p.y * 1.7 - p.x * 0.5 - uTime * 0.3);
}

vec3 gradeLand(vec3 color, vec2 point) {
  // Only water is much bluer than it is red.
  float water = smoothstep(0.20, 0.34, color.b - color.r);

  color = mix(color, color * color * (3.0 - 2.0 * color), uContrast);

  float light = brightness(color);
  float strength = max(color.r, max(color.g, color.b)) - min(color.r, min(color.g, color.b));
  color = mix(vec3(light), color, 1.0 + uVibrance * (1.0 - strength));

  // Calms the bright yellow-greens, so the fields look sunlit and not neon.
  float green = smoothstep(0.04, 0.30, color.g - max(color.r, color.b));
  float lime = smoothstep(0.15, 0.50, min(color.r, color.g) - color.b) * smoothstep(0.0, 0.10, color.g - color.r);
  color = mix(color, vec3(light) * vec3(1.03, 1.0, 0.90), 0.26 * max(green, lime) * uToning);

  vec3 shadowTone = vec3(-0.022, 0.006, 0.040) * (1.0 - smoothstep(0.0, 0.50, light));
  vec3 lightTone = vec3(0.060, 0.012, -0.020) * smoothstep(0.35, 0.90, light) * (1.0 - water);
  color += (shadowTone + lightTone) * uToning;

  if (water > 0.0 && uGlints > 0.0) {
    // The sun catches some patches of water and leaves others calm.
    float waves = swell(point);
    float sunlit = smoothstep(0.05, 0.65, waves);
    color += water * uGlints * (0.05 * waves + vec3(1.0, 0.95, 0.80) * glintsAt(point) * sunlit);
  }
  return clamp(color, 0.0, 1.0);
}
