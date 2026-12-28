attribute vec2 velocity; // map units a second
attribute vec3 life;     // start, seconds, size in map units
uniform float uNow;
uniform vec2 uCentre;    // middle of the screen, in map units
uniform vec2 uSize;      // screen, in CSS pixels
uniform float uScale;    // CSS pixels per map unit
uniform float uPixelRatio;
varying float vAge;      // 0: new, 1: gone
varying float vSeed;

void main() {
  float seconds = uNow - life.x;
  vAge = seconds / life.y;
  vSeed = position.z;
  if (life.y <= 0.0 || vAge < 0.0 || vAge >= 1.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // off the screen
    gl_PointSize = 0.0;
    return;
  }
  // The air slows the particle down.
  vec2 point = position.xy + velocity * (1.0 - exp(-seconds * 1.6)) / 1.6;
  vec2 screen = (point - uCentre) * uScale / (uSize * 0.5);
  gl_Position = vec4(screen.x, -screen.y, 0.0, 1.0);
  gl_PointSize = life.z * mix(0.45, 1.6, sqrt(vAge)) * uScale * uPixelRatio;
}
