import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AIRCRAFT, BIRDS } from '../../data/flyers.js';
import { assetUrl } from '../../lib/utils.js';

const modelUrl = (name) => assetUrl(`models/${name}.glb`);

/** Loads public/models/<name>.glb. The nose points along +x, up is +y, and the wings are 1 unit wide. */
export function useFlyerModel(name) {
  const { scene } = useLoader(GLTFLoader, modelUrl(name));
  const { geometry, material } = scene.children[0];
  return { geometry, material };
}

export function preloadFlyerModels() {
  [...Object.values(AIRCRAFT), ...Object.values(BIRDS)].forEach(({ model }) =>
    useLoader.preload(GLTFLoader, modelUrl(model)),
  );
}
