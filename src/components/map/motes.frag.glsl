varying float vAlpha;
varying float vSoftness;

void main() {
  float radius = length(gl_PointCoord - 0.5) * 2.0;
  float halo = pow(max(0.0, 1.0 - radius), 2.0);
  float core = 1.0 - smoothstep(0.12, 0.45, radius);
  float glow = mix(max(core, halo * 0.6), halo, vSoftness) * vAlpha;
  vec3 color = mix(vec3(1.0, 0.78, 0.36), vec3(1.0, 0.96, 0.78), core);
  // Covers a little and adds light a lot, so motes glow over land and still show over clouds.
  gl_FragColor = vec4(color * glow, glow * 0.6);
}
