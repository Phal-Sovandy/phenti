// position holds random numbers from 0 to 1: xy is the place on the screen, z the phase.
attribute float depth;
uniform vec2 uSize;        // screen, in CSS pixels
uniform vec2 uPan;         // how far the map was dragged, in CSS pixels
uniform float uPixelRatio;
uniform float uTime;       // seconds
varying float vAlpha;
varying float vSoftness;

const float MARGIN = 30.0;

void main() {
  float phase = position.z * 6.2832;
  vec2 wind = vec2(9.0, -5.0) * (0.5 + depth * 1.6) * uTime;
  vec2 sway = vec2(sin(uTime * 0.31 + phase), cos(uTime * 0.43 + phase * 2.0)) * (10.0 + depth * 16.0);

  // Leaving one side of the screen means coming back on the other.
  vec2 area = uSize + MARGIN * 2.0;
  vec2 point = mod(position.xy * area + wind + sway + uPan * (1.05 + depth * 0.5), area) - MARGIN;
  gl_Position = vec4(point.x / uSize.x * 2.0 - 1.0, 1.0 - point.y / uSize.y * 2.0, 0.0, 1.0);
  gl_PointSize = mix(10.0, 34.0, depth) * uPixelRatio;

  float twinkle = 0.5 + 0.5 * sin(uTime * (0.6 + position.z) + phase * 3.0);
  vAlpha = mix(1.0, 0.45, sqrt(depth)) * (0.25 + 0.75 * twinkle) * smoothstep(0.0, 2.5, uTime);
  vSoftness = depth;
}
