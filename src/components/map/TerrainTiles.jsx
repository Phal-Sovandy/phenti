import { useEffect, useState } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { LinearFilter, SRGBColorSpace, TextureLoader } from 'three';
import { MAP_HEIGHT, MAP_WIDTH } from '../../lib/constants.js';
import { mapView } from '../../lib/mapView.js';
import { assetUrl, prefersReducedMotion } from '../../lib/utils.js';
import { visibleTiles } from '../../lib/visibleTiles.js';
import { gradeTerrain, terrainUniforms } from './gradeTerrain.js';

const loader = new TextureLoader();

/** The tiles on the screen. React only re-renders when the list really changes. */
function useVisibleTiles() {
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const [tiles, setTiles] = useState([]);

  useEffect(() => {
    const update = () => {
      const next = visibleTiles(mapView, pixelRatio);
      setTiles((current) =>
        current.length === next.length && current.every((tile, i) => tile.key === next[i].key) ? current : next,
      );
    };
    update();
    return mapView.subscribe(update);
  }, [pixelRatio]);

  return tiles;
}

function Tile({ tile }) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    let current = true;
    const loading = loader.load(assetUrl(`map/${tile.key}.webp`), (loaded) => {
      if (!current) return;
      loaded.colorSpace = SRGBColorSpace;
      loaded.minFilter = LinearFilter;
      loaded.generateMipmaps = false;
      setTexture(loaded);
    });
    return () => {
      current = false;
      loading.dispose(); // frees graphics memory when the tile leaves the screen
    };
  }, [tile.key]);

  if (!texture) return null;
  return (
    <mesh position={[tile.x, -tile.y, tile.level]} renderOrder={tile.level}>
      <planeGeometry args={[tile.width, tile.height]} />
      <meshBasicMaterial map={texture} onBeforeCompile={gradeTerrain} depthTest={false} depthWrite={false} />
    </mesh>
  );
}

/** A whole-country picture, with sharper tiles on top of it after zooming in. */
export default function TerrainTiles() {
  const tiles = useVisibleTiles();
  const overview = useLoader(TextureLoader, assetUrl('map/0.webp'));
  const [still] = useState(prefersReducedMotion);

  useFrame(({ viewport }, delta) => {
    terrainUniforms.uScale.value = mapView.scale * viewport.dpr;
    if (!still) terrainUniforms.uTime.value += Math.min(delta, 0.1);
  });

  return (
    <>
      <mesh position={[MAP_WIDTH / 2, -MAP_HEIGHT / 2, 0]}>
        <planeGeometry args={[MAP_WIDTH, MAP_HEIGHT]} />
        <meshBasicMaterial
          map={overview}
          map-colorSpace={SRGBColorSpace}
          onBeforeCompile={gradeTerrain}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
      {tiles.map((tile) => (
        <Tile key={tile.key} tile={tile} />
      ))}
    </>
  );
}
