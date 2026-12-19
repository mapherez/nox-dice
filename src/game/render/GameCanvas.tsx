import { portraitCamera, portraitSlot } from './portraitLayout';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, useMemo } from 'react';
import { CanvasTexture, Mesh, PerspectiveCamera, SRGBColorSpace, TextureLoader } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { useSettingsStore } from '../store/useSettingsStore';
import type { Die } from '../core/types';
import { getPotentialScoringDieIds } from '../core/scoring';

type Props = {
  dice: Die[];
  menu?: boolean;
  phone?: boolean;
  portrait?: boolean;
  onToggleDie?: (id: string) => void;
  duration?: number;
  throwId?: number;
};

// The exported GLB is Y-up. Rotate the result towards +Y before tilting the table.
const half = Math.PI / 2;
const faces = [
  [0, 0],
  [0, -half],
  [-half, 0],
  [half, 0],
  [0, half],
  [Math.PI, 0],
];
// Local table coordinates. The display dice sit at different depths on one plane.
const layout = [
  [-0.65, -0.95, 0.28],
  [-0.9, 0.85, -0.54],
  [0.98, 0.12, 0.43],
];
function contactTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const fade = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  fade.addColorStop(0, '#000');
  fade.addColorStop(0.52, '#000d');
  fade.addColorStop(1, '#0000');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 96, 96);
  return new CanvasTexture(canvas);
}

function Dice({ dice, menu, phone, portrait, onToggleDie, duration = 0, throwId }: Props) {
  const { scene } = useLoader(GLTFLoader, '/tavern/die.glb');
  const geometry = (scene.getObjectByProperty('isMesh', true) as Mesh).geometry;
  const [map, normalMap, mask] = useLoader(
    TextureLoader,
    ['Ivory', 'Relief_N', 'Enamel'].map((name) => '/tavern/' + name + '.webp'),
  );
  const { camera, size, invalidate } = useThree();
  const shadow = useMemo(() => (phone ? null : contactTexture()), [phone]);
  useLayoutEffect(() => () => shadow?.dispose(), [shadow]);
  const meshes = useRef<Mesh[]>([]);
  const start = useRef(0);
  useLayoutEffect(() => {
    for (const texture of [map, normalMap, mask]) {
      texture.flipY = false;
      texture.needsUpdate = true;
    }
    map.colorSpace = SRGBColorSpace;
    if (!(camera instanceof PerspectiveCamera)) return;
    // Match the table capture pitch, then crop the frustum to the small dice canvas.
    const pitch = ((menu ? 27 : portrait ? portraitCamera.pitch : 36.45) * Math.PI) / 180;
    const distance = menu ? 7.2 : portrait ? portraitCamera.distance : 11.5;
    camera.position.set(0, distance * Math.sin(pitch), distance * Math.cos(pitch));
    camera.lookAt(0, 0, 0);
    const height = portrait
      ? portraitCamera.height
      : Math.max(menu ? 2.75 : 2.4, ((menu ? 3.95 : 8.25) * size.height) / size.width);
    camera.fov = (360 / Math.PI) * Math.atan(height / (2 * distance));
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
    invalidate();
  }, [map, normalMap, mask, camera, size, menu, portrait, invalidate]);
  useLayoutEffect(() => {
    start.current = throwId ? performance.now() : -Infinity;
    invalidate();
  }, [throwId, invalidate]);
  useFrame(() => {
    const progress = duration ? Math.min(1, (performance.now() - start.current) / duration) : 1;
    meshes.current.forEach((mesh, i) => {
      if (!mesh || !dice[i]) return;
      const [x, z] = faces[dice[i].face - 1];
      const spin = Math.PI * 2 * (1 - progress) ** 2;
      mesh.rotation.set(x + spin, (i % 2 ? 1 : -1) * spin, z + spin, 'XYZ');
      mesh.position.y = Math.sin(progress * Math.PI) * 0.22;
    });
    if (progress < 1) invalidate();
  });
  const potential = onToggleDie ? getPotentialScoringDieIds(dice) : [];
  return (
    <>
      {menu ? (
        <>
          <hemisphereLight args={['#fff1de', '#68638a', 1.65]} />
          <directionalLight position={[-4, 6, 3]} intensity={2.2} color="#ffdbad" />
          <directionalLight position={[3, 2, -3]} intensity={2} color="#aecaff" />
          <directionalLight position={[0, -4, 4]} intensity={0.52} color="#c7caff" />
        </>
      ) : (
        <>
          <hemisphereLight args={['#fff1dd', '#aa7560', 1.65]} />
          <directionalLight position={[-5, 6, -2]} intensity={2.1} color="#ffdbad" />
          <directionalLight position={[5, 3, -3]} intensity={1.5} color="#ffcc89" />
        </>
      )}
      {dice.map((die, i) => {
        const slot = portrait ? portraitSlot(i, dice.length) : null;
        const [x, depth, yaw] = menu
          ? layout[i]
          : slot
            ? [slot.x, slot.depth, 0]
            : [(i - (dice.length - 1) / 2) * 1.31, 0, 0];
        const lit = potential.includes(die.id);
        return (
          <group
            key={i}
            position={[x, 0, depth]}
            onClick={(e) => {
              e.stopPropagation();
              onToggleDie?.(die.id);
            }}
          >
            {shadow && (
              <mesh position={[0.06, -0.49, 0.045]} rotation={[-half, 0, 0]}>
                <planeGeometry args={[2, 1.9]} />
                <meshBasicMaterial transparent map={shadow} depthWrite={false} />
              </mesh>
            )}
            {(lit || die.selected) && (
              <mesh position={[0, -0.478, 0]} rotation={[-half, 0, 0]}>
                <ringGeometry
                  args={
                    phone ? [die.selected ? 0.54 : 0.58, 0.609, 64] : [die.selected ? 0.64 : 0.675, 0.704, 64]
                  }
                />
                <meshBasicMaterial
                  color={die.selected ? '#ffe57b' : '#e9a43c'}
                  transparent
                  opacity={die.selected ? 1 : 0.86}
                />
              </mesh>
            )}
            <group position={[0, die.selected ? 0.24 : 0, 0]} rotation={[0, yaw, 0]}>
              <mesh
                ref={(m) => {
                  if (m) meshes.current[i] = m;
                }}
                geometry={geometry}
                scale={phone ? 9.55 : 10.1}
              >
                <meshStandardMaterial
                  map={map}
                  normalMap={normalMap}
                  roughness={menu ? 0.39 : 0.68}
                  color={die.locked ? '#7a6767' : 'white'}
                  emissiveMap={mask}
                  emissive={die.selected ? '#fff5b3' : lit ? '#fadc95' : '#4d3924'}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </>
  );
}

export function GameCanvas(props: Props) {
  const resolution = useSettingsStore((s) => s.resolution);
  if (typeof WebGL2RenderingContext === 'undefined') return null;
  return (
    <Canvas
      camera={{ position: [0, 0, 10] }}
      dpr={resolution === 3 ? 3 : [1, resolution]}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
    >
      <Dice {...props} />
    </Canvas>
  );
}
