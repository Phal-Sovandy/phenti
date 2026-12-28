varying vec2 vPlace; // boat lengths from the middle of the boat: x forward, y to the side

void main() {
  vPlace = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
