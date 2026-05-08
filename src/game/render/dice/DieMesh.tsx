import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Group, MeshStandardMaterial } from 'three';
import type { Die, PlayerId } from '../../core/types';
import { createBoneDiceTexture, createObsidianDiceTexture } from '../assets/proceduralTextures';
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
  const isObsidian = isCpu;
  const diceTexture = useMemo(
    () => (isObsidian ? createObsidianDiceTexture() : createBoneDiceTexture()),
    [isObsidian],
  );
  const hotDiceGlow = visualEvent === 'hot-dice' && !die.locked;
  const pipColor = die.selected
    ? DICE_COLORS.selectedPip
    : isObsidian
      ? DICE_COLORS.obsidianPip
      : DICE_COLORS.pip;
  const pipEmissive = die.selected || isObsidian || hotDiceGlow ? DICE_COLORS.selectedGlow : '#000000';
  const pipEmissiveIntensity = die.selected ? 0.65 : isObsidian ? 0.42 : hotDiceGlow ? 0.55 : 0;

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
          color={die.locked ? (isObsidian ? '#9ca3af' : '#b7aa91') : '#ffffff'}
          emissive={
            hotDiceGlow
              ? DICE_COLORS.hotDiceGlow
              : die.selected
                ? DICE_COLORS.selectedGlow
                : die.locked
                  ? DICE_COLORS.lockedGlow
                  : '#000000'
          }
          emissiveIntensity={hotDiceGlow ? 0.26 : die.selected ? (isObsidian ? 0.08 : 0.18) : die.locked ? 0.08 : 0}
          flatShading
          map={diceTexture}
          metalness={isObsidian ? 0.18 : 0.02}
          roughness={isObsidian ? 0.54 : 0.82}
        />
      </mesh>

      {pips.map(([x, z], index) => (
        <mesh
          key={`${die.face}-${index}`}
          position={[x, DICE_HALF_SIZE + 0.006, z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[PIP_RADIUS, 10]} />
          <meshStandardMaterial
            color={pipColor}
            emissive={pipEmissive}
            emissiveIntensity={pipEmissiveIntensity}
          />
        </mesh>
      ))}

      <WornEdgeMarks isObsidian={isObsidian} />
      <RuneEtchings hotDiceGlow={hotDiceGlow} isObsidian={isObsidian} selected={die.selected} />

      {(die.selected || die.locked || canSelect || isCpu || hotDiceGlow) && (
        <mesh position={[0, -DICE_HALF_SIZE - 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.54, 0.018, 4, 28]} />
          <meshStandardMaterial
            ref={ringMaterialRef}
            color={
              hotDiceGlow
                ? DICE_COLORS.hotDiceGlow
                : die.selected
                ? DICE_COLORS.selectedGlow
                : die.locked
                  ? DICE_COLORS.lockedGlow
                  : isCpu
                    ? '#9f2b3f'
                    : DICE_COLORS.scoringGlow
            }
            emissive={
              hotDiceGlow
                ? DICE_COLORS.hotDiceGlow
                : die.selected
                ? DICE_COLORS.selectedGlow
                : die.locked
                  ? DICE_COLORS.lockedGlow
                  : isCpu
                    ? '#9f2b3f'
                    : DICE_COLORS.scoringGlow
            }
            emissiveIntensity={die.selected || hotDiceGlow ? 1.2 : 0.55}
            transparent
            opacity={die.selected || hotDiceGlow ? 0.92 : 0.45}
          />
        </mesh>
      )}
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
