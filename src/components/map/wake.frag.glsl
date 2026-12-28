uniform sampler2D uNoise;
uniform float uTravel;   // boat lengths sailed so far
uniform float uStrength; // 0: standing still, 1: full speed
uniform float uPresence;
uniform float uWidth;    // of the hull, in boat lengths
varying vec2 vPlace;

void main() {
  float side = abs(vPlace.y);
  float behind = 0.42 - vPlace.x; // distance from the bow
  // The foam stays on the water while the boat moves on.
  vec2 water = vec2(vPlace.x + uTravel, vPlace.y);
  float coarse = texture2D(uNoise, water * vec2(0.10, 0.22)).r;
  float fine = texture2D(uNoise, water * vec2(0.33, 0.45) + 0.4).g;
  float bubbles = smoothstep(0.36, 0.64, coarse * 0.45 + fine * 0.55);

  float fade = 1.0 - smoothstep(0.5, 3.1, behind);
  float arm = uWidth * 0.42 + max(0.0, behind - 0.1) * 0.21;
  float arms = exp(-pow((side - arm) / (0.022 + behind * 0.022), 2.0)) * step(0.0, behind);
  float churn = exp(-pow(side / (uWidth * 0.32 + max(0.0, behind - 1.0) * 0.07), 2.0)) * smoothstep(0.75, 1.0, behind);
  float foam = (arms * 0.75 + churn * 0.85) * fade * fade * mix(0.25, 1.0, bubbles) * uStrength;

  // A soft shadow on the water, away from the light.
  vec2 under = (vPlace - vec2(0.02, uWidth * 0.12)) / vec2(0.55, uWidth * 0.68);
  float shadow = 0.38 * (1.0 - smoothstep(0.55, 1.15, length(under)));

  foam *= uPresence;
  shadow *= uPresence;
  gl_FragColor = vec4(vec3(0.95, 0.99, 1.0) * foam + vec3(0.02, 0.13, 0.22) * shadow * (1.0 - foam), foam + shadow * (1.0 - foam));
}
