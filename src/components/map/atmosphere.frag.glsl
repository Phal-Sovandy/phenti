uniform vec2 uResolution; // pixels
uniform float uSunlight;
uniform float uVignette;

const vec3 SUN = vec3(1.0, 0.74, 0.38);
const vec3 CORNER = vec3(0.16, 0.34, 0.56);

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution; // (0, 1) is the upper left
  float sun = uSunlight * exp(-2.6 * dot(uv - vec2(0.0, 1.05), uv - vec2(0.0, 1.05)));
  vec2 fromCentre = (uv - 0.5) * 2.0;
  float corner = uVignette * smoothstep(0.55, 1.9, dot(fromCentre, fromCentre)) * (1.0 - 0.8 * exp(-3.0 * distance(uv, vec2(0.0, 1.0))));

  // Two see-through layers in one: first the corners, then the sunlight.
  vec3 color = CORNER * corner * (1.0 - sun) + SUN * sun;
  gl_FragColor = vec4(color, 1.0 - (1.0 - corner) * (1.0 - sun));
}
