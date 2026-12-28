uniform sampler2D uNoise;
varying float vAge;
varying float vSeed;

const vec3 LIGHT = vec3(1.0, 0.990, 0.955);
const vec3 SHADE = vec3(0.770, 0.825, 0.900);
const vec3 SHADOW = vec3(0.330, 0.430, 0.590);

float lumpsAt(vec2 p) {
  return texture2D(uNoise, p * 0.11 + vec2(vSeed, vSeed * 7.3) + vAge * 0.03).r - 0.5;
}

float bodyAt(vec2 p, float softness) {
  float fall = length(p) + lumpsAt(p) * 1.5 + vAge * 0.45;
  return 1.0 - smoothstep(0.55 - softness, 0.55 + softness, fall);
}

void main() {
  vec2 p = (gl_PointCoord * 2.0 - 1.0) * 1.25; // room for the shadow
  float inside = 1.0 - smoothstep(0.80, 1.0, length(gl_PointCoord * 2.0 - 1.0));
  float fade = inside * smoothstep(0.0, 0.05, vAge) * pow(1.0 - vAge, 1.1);
  float body = bodyAt(p, 0.24) * fade;
  float shadow = bodyAt(p - vec2(0.20, 0.26), 0.40) * fade * 0.16;

  // Lit from the upper left, like the clouds.
  float light = smoothstep(-0.70, 0.10, dot(p, vec2(-0.6, -0.8)) + lumpsAt(p));
  vec3 color = mix(SHADE, LIGHT, light);
  gl_FragColor = vec4(color * body + SHADOW * shadow * (1.0 - body), body + shadow * (1.0 - body));
}
