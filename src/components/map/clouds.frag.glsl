// cloudShape.glsl comes before this.
uniform float uSmoke;        // 0: none, 1: normal

const vec2 SHADOW_OFFSET = vec2(15.0, 20.0);
const vec3 CLOUD_LIGHT = vec3(1.0, 0.984, 0.940);
const vec3 CLOUD_MIDDLE = vec3(0.900, 0.915, 0.935);
const vec3 CLOUD_SHADE = vec3(0.600, 0.685, 0.800);
const vec3 SMOKE_LIGHT = vec3(1.0, 0.980, 0.940);
const vec3 SMOKE_SHADE = vec3(0.800, 0.840, 0.890);
const vec2 SMOKE_WIND = vec2(10.0, -4.5);

// How close the clouds are, blurred so that it also reaches some way into the country.
float cloudsNearby(vec2 point) {
  float sum = distanceOutside(point + vec2(52.0, 18.0)) + distanceOutside(point + vec2(-18.0, 52.0))
    + distanceOutside(point + vec2(-52.0, -18.0)) + distanceOutside(point + vec2(18.0, -52.0));
  return smoothstep(0.0, 55.0, sum * 0.25);
}

// Curling smoke. x: thickness from 0 to 1, y: noise for light and shade.
vec2 smokeAt(vec2 point) {
  vec2 curl = texture2D(uNoise, (point - SMOKE_WIND * 0.4 * uTime) / 1300.0 + vec2(uTime * 0.004, 0.0)).rg - 0.5;
  vec2 p = point + curl * 260.0;
  float broad = texture2D(uNoise, (p - SMOKE_WIND * uTime) / vec2(1050.0, 700.0)).g;
  float fine = texture2D(uNoise, (p + curl * 90.0 - SMOKE_WIND * 1.4 * uTime) / vec2(520.0, 330.0) + 0.3).r;
  return vec2(smoothstep(0.38, 0.62, broad * 0.55 + fine * 0.45), fine);
}

void main() {
  vec2 point = mapPointHere();

  float closing = closingClouds();
  float here = distanceOutside(point) + closing;
  float towardsLight = distanceOutside(point - SHADOW_OFFSET) + closing;

  vec3 color = vec3(0.0); // already multiplied by alpha
  float alpha = 0.0;

  // Deep inside the country there is never any cloud, only smoke.
  if (max(here, towardsLight) > 0.5) {
    vec2 cloud = cloudAt(point);
    float density = densityFrom(here, cloud.y);
    float cover = coverFrom(density);
    float shadow = 0.32 * smoothstep(30.0, 66.0, densityFrom(towardsLight, cloudAt(point - SHADOW_OFFSET).y));

    // Tops catch the sun; hollows between the puffs are cool and dim.
    float light = clamp(cloud.x * 0.66 + smoothstep(0.45, 1.0, cloud.y) * 0.40, 0.0, 1.0);
    vec3 tone = mix(CLOUD_SHADE, CLOUD_MIDDLE, smoothstep(0.05, 0.70, light));
    tone = mix(tone, CLOUD_LIGHT, smoothstep(0.66, 0.98, light));
    tone = mix(tone, CLOUD_LIGHT, 0.35 * (1.0 - smoothstep(31.0, 62.0, density))); // sun through thin edges

    color = tone * cover;
    alpha = cover + shadow * (1.0 - cover);
  }

  if (uSmoke > 0.0) {
    vec2 smoke = smokeAt(point);
    float near = cloudsNearby(point) + (1.0 - uOpen);
    float amount = smoke.x * mix(0.24, 0.95, clamp(near, 0.0, 1.0)); // thin over the land
    amount = clamp(amount * (1.0 - 0.72 * alpha) * uSmoke, 0.0, 0.9); // the puffs stay clear
    vec3 tone = mix(SMOKE_SHADE, SMOKE_LIGHT, smoothstep(0.30, 0.62, smoke.y));
    color = mix(color, tone, amount);
    alpha = mix(alpha, 1.0, amount);
  }

  gl_FragColor = vec4(color, alpha);
}
