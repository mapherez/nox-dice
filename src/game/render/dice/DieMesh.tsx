import { useFrame } from '@react-three/fiber';
import { useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { NearestFilter, SRGBColorSpace, TextureLoader, type Group, type MeshStandardMaterial } from 'three';
import obsidianDiceFaceUrl from '../../../assets/textures/obsidian-dice-face.png';
import type { Die, PlayerId } from '../../core/types';
import { getDiceSettleDurationMs } from '../../settings/animationTiming';
import type { AnimationSpeed } from '../../store/useSettingsStore';
import { DICE_COLORS } from './diceMaterials';
import { DICE_HALF_SIZE, DICE_SIZE, PIP_OFFSET, PIP_RADIUS } from './diceGeometry';
import { easeOutCubic } from './diceAnimations';
import type { VisualEvent } from '../effects/visualEvents';

type DieMeshProps = {
  activePlayer: PlayerId;
  animationSpeed: AnimationSpeed;
  canSelect: boolean;
  die: Die;
  position: [number, number, number];
  onToggle: () => void;
  reducedMotion: boolean;
  visualEvent: VisualEvent;
};

export function DieMesh({
  activePlayer,
  animationSpeed,
  canSelect,
  die,
  position,
  onToggle,
  reducedMotion,
  visualEvent,
}: DieMeshProps) {
  const groupRef = useRef<Group>(null);
  const ringMaterialRef = useRef<MeshStandardMaterial>(null);
  const [animationStartedAt, setAnimationStartedAt] = useState(() => performance.now());
  const pips = useMemo(() => getPipPositions(die.face), [die.face]);
  const isCpu = activePlayer === 'cpu';
  const isObsidian = true;
  const diceTexture = useLoader(TextureLoader, obsidianDiceFaceUrl);
  const hotDiceGlow = visualEvent === 'hot-dice' && !die.locked;
  const pipColor = die.selected ? DICE_COLORS.selectedPip : DICE_COLORS.obsidianPip;
  const pipEmissive = die.selected || hotDiceGlow ? DICE_COLORS.selectedGlow : '#6f4a1b';
  const pipEmissiveIntensity = die.selected ? 0.62 : hotDiceGlow ? 0.55 : 0.22;

  useEffect(() => {
    diceTexture.colorSpace = SRGBColorSpace;
    diceTexture.magFilter = NearestFilter;
    diceTexture.minFilter = NearestFilter;
    diceTexture.needsUpdate = true;
  }, [diceTexture]);

  useEffect(() => {
    setAnimationStartedAt(performance.now());
  }, [die.face, die.id]);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = performance.now() - animationStartedAt;
    const durationMs = getDiceSettleDurationMs({ animationSpeed, reducedMotion });
    const progress = reducedMotion ? 1 : Math.min(1, elapsed / durationMs);
    const eased = easeOutCubic(progress);
    const tumble = reducedMotion ? 0 : (1 - eased) * Math.PI * 2.4;
    const lift = reducedMotion ? 0 : Math.sin(eased * Math.PI) * 0.16;

    group.position.set(position[0], position[1] + lift, position[2]);
    group.rotation.set(tumble * 0.45, tumble, (1 - eased) * Math.PI * 0.55);

    if (ringMaterialRef.current) {
      const pulse = reducedMotion ? 0.5 : (Math.sin(clock.elapsedTime * 5.2) + 1) / 2;
      ringMaterialRef.current.opacity = die.selected || hotDiceGlow ? 0.72 + pulse * 0.22 : 0.34 + pulse * 0.12;
      ringMaterialRef.current.emissiveIntensity = die.selected || hotDiceGlow ? 0.85 + pulse * 0.45 : 0.42;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          if (canSelect) onToggle();
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (canSelect) document.body.style.cursor = 'pointer';
        }}
        userData={{ dieId: die.id, face: die.face }}
      >
        <boxGeometry args={[DICE_SIZE, DICE_SIZE, DICE_SIZE]} />
        <meshStandardMaterial
          color={die.locked ? '#8f806b' : '#ffffff'}
          emissive={
            hotDiceGlow
              ? DICE_COLORS.hotDiceGlow
              : die.selected
                ? DICE_COLORS.selectedGlow
                : die.locked
                  ? DICE_COLORS.lockedGlow
                  : '#000000'
          }
          emissiveIntensity={hotDiceGlow ? 0.28 : die.selected ? 0.16 : die.locked ? 0.08 : 0}
          flatShading
          map={diceTexture}
          metalness={0.24}
          roughness={0.62}
        />
      </mesh>

      {(die.selected || hotDiceGlow) && (
        <mesh>
          <boxGeometry args={[DICE_SIZE + 0.035, DICE_SIZE + 0.035, DICE_SIZE + 0.035]} />
          <meshBasicMaterial
            color={DICE_COLORS.selectedGlow}
            transparent
            opacity={hotDiceGlow ? 0.42 : 0.68}
            wireframe
          />
        </mesh>
      )}

      <FacePips
        color={pipColor}
        emissive={pipEmissive}
        emissiveIntensity={pipEmissiveIntensity}
        pips={pips}
        side="top"
      />
      <FacePips
        color={pipColor}
        emissive={pipEmissive}
        emissiveIntensity={pipEmissiveIntensity * 0.74}
        pips={pips}
        side="front"
      />
      <FacePips
        color={pipColor}
        emissive={pipEmissive}
        emissiveIntensity={pipEmissiveIntensity * 0.6}
        pips={pips}
        side="right"
      />

      <WornEdgeMarks isObsidian={isObsidian} />
      <RuneEtchings hotDiceGlow={hotDiceGlow} isObsidian={isObsidian} selected={die.selected} />

      {(die.selected || die.locked || canSelect || isCpu || hotDiceGlow) && (
        <SelectionRuneRing
          hotDiceGlow={hotDiceGlow}
          isCpu={isCpu}
          locked={die.locked}
          materialRef={ringMaterialRef}
          selected={die.selected}
        />
      )}
    </group>
  );
}

function FacePips({
  color,
  emissive,
  emissiveIntensity,
  pips,
  side,
}: {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  pips: Array<[number, number]>;
  side: 'top' | 'front' | 'right';
}) {
  const radius = side === 'top' ? PIP_RADIUS : PIP_RADIUS * 0.72;

  return (
    <>
      {pips.map(([first, second], index) => {
        const transform =
          side === 'top'
            ? {
                position: [first, DICE_HALF_SIZE + 0.007, second] as [number, number, number],
                rotation: [-Math.PI / 2, 0, 0] as [number, number, number],
              }
            : side === 'front'
              ? {
                  position: [first, second, DICE_HALF_SIZE + 0.007] as [number, number, number],
                  rotation: [0, 0, 0] as [number, number, number],
                }
              : {
                  position: [DICE_HALF_SIZE + 0.007, second, first] as [number, number, number],
                  rotation: [0, Math.PI / 2, 0] as [number, number, number],
                };

        return (
          <mesh key={`${side}-${index}`} position={transform.position} rotation={transform.rotation}>
            <circleGeometry args={[radius, 10]} />
            <meshStandardMaterial
              color={color}
              emissive={emissive}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
        );
      })}
    </>
  );
}

function SelectionRuneRing({
  hotDiceGlow,
  isCpu,
  locked,
  materialRef,
  selected,
}: {
  hotDiceGlow: boolean;
  isCpu: boolean;
  locked: boolean;
  materialRef: RefObject<MeshStandardMaterial | null>;
  selected: boolean;
}) {
  const color = hotDiceGlow
    ? DICE_COLORS.hotDiceGlow
    : selected
      ? DICE_COLORS.selectedGlow
      : locked
        ? DICE_COLORS.lockedGlow
        : isCpu
          ? '#8f3f22'
          : DICE_COLORS.scoringGlow;
  const strong = selected || hotDiceGlow;

  return (
    <group position={[0, -DICE_HALF_SIZE - 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <torusGeometry args={[0.55, strong ? 0.02 : 0.014, 4, 32]} />
        <meshStandardMaterial
          ref={materialRef}
          color={color}
          emissive={color}
          emissiveIntensity={strong ? 1.35 : 0.55}
          transparent
          opacity={strong ? 0.9 : 0.42}
        />
      </mesh>
      {strong ? (
        <>
          <mesh>
            <torusGeometry args={[0.67, 0.01, 4, 36]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.9}
              transparent
              opacity={0.72}
            />
          </mesh>
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index / 12) * Math.PI * 2;
            const x = Math.cos(angle) * 0.67;
            const y = Math.sin(angle) * 0.67;

            return (
              <mesh key={index} position={[x, y, 0.004]} rotation={[0, 0, angle]}>
                <boxGeometry args={[0.105, 0.018, 0.01]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={1.1}
                  transparent
                  opacity={0.72}
                />
              </mesh>
            );
          })}
        </>
      ) : null}
    </group>
  );
}

function WornEdgeMarks({ isObsidian }: { isObsidian: boolean }) {
  const color = isObsidian ? DICE_COLORS.obsidianEdge : DICE_COLORS.boneShadow;

  return (
    <>
      {[
        [-0.28, -0.43, 0.22, 0.026],
        [0.34, 0.44, 0.18, 0.022],
        [-0.45, 0.16, 0.018, 0.22],
        [0.46, -0.22, 0.018, 0.2],
      ].map(([x, z, width, depth]) => (
        <mesh key={`${x}-${z}`} position={[x, DICE_HALF_SIZE + 0.012, z]}>
          <boxGeometry args={[width, 0.012, depth]} />
          <meshStandardMaterial color={color} roughness={0.95} transparent opacity={0.66} />
        </mesh>
      ))}
    </>
  );
}

function RuneEtchings({
  hotDiceGlow,
  isObsidian,
  selected,
}: {
  hotDiceGlow: boolean;
  isObsidian: boolean;
  selected: boolean;
}) {
  const glowing = selected || hotDiceGlow || isObsidian;
  const color = glowing ? DICE_COLORS.selectedGlow : '#6f5745';

  return (
    <>
      {[
        [-0.32, 0.3, 0.22, Math.PI / 4],
        [0.34, -0.32, 0.18, -Math.PI / 4],
      ].map(([x, z, width, rotation]) => (
        <mesh key={`${x}-${z}`} position={[x, DICE_HALF_SIZE + 0.018, z]} rotation={[0, rotation, 0]}>
          <boxGeometry args={[width, 0.01, 0.018]} />
          <meshStandardMaterial
            color={color}
            emissive={glowing ? DICE_COLORS.selectedGlow : '#000000'}
            emissiveIntensity={hotDiceGlow ? 0.8 : selected || isObsidian ? 0.35 : 0}
            roughness={0.7}
            transparent
            opacity={0.82}
          />
        </mesh>
      ))}
    </>
  );
}

function getPipPositions(face: Die['face']): Array<[number, number]> {
  const left = -PIP_OFFSET;
  const right = PIP_OFFSET;
  const top = -PIP_OFFSET;
  const bottom = PIP_OFFSET;
  const center = 0;

  switch (face) {
    case 1:
      return [[center, center]];
    case 2:
      return [
        [left, top],
        [right, bottom],
      ];
    case 3:
      return [
        [left, top],
        [center, center],
        [right, bottom],
      ];
    case 4:
      return [
        [left, top],
        [right, top],
        [left, bottom],
        [right, bottom],
      ];
    case 5:
      return [
        [left, top],
        [right, top],
        [center, center],
        [left, bottom],
        [right, bottom],
      ];
    case 6:
      return [
        [left, top],
        [right, top],
        [left, center],
        [right, center],
        [left, bottom],
        [right, bottom],
      ];
  }
}
