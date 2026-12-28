import { LOOK } from '../../data/look.js';
import grade from './grade.glsl?raw';

/** Shared by every tile, so one update per frame is enough. */
export const terrainUniforms = {
  uTime: { value: 0 },
  uScale: { value: 1 }, // drawing-buffer pixels per map unit
  uContrast: { value: LOOK.contrast },
  uVibrance: { value: LOOK.vibrance },
  uToning: { value: LOOK.toning },
  uGlints: { value: LOOK.glints },
};

/** For onBeforeCompile: adds colour grading and moving water to a basic material. */
export function gradeTerrain(shader) {
  Object.assign(shader.uniforms, terrainUniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vMapPoint;')
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvMapPoint = (modelMatrix * vec4(transformed, 1.0)).xy;',
    );
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${grade}`)
    .replace(
      '#include <colorspace_fragment>',
      '#include <colorspace_fragment>\ngl_FragColor.rgb = gradeLand(gl_FragColor.rgb, vMapPoint);',
    );
}
