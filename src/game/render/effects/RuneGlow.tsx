import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group, MeshStandardMaterial } from 'three';
import type { VisualEvent } from './visualEvents';

type RuneGlowProps = {
  event: VisualEvent;
  reducedMotion: boolean;
};

export function RuneGlow({ event, reducedMotion }: RuneGlowProps) {
  const groupRef = useRef<Group>(null);
  const ringRef = useRef<MeshStandardMaterial>(null);
  const smokeRef = useRef<MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const pulse = reducedMotion ? 0.5 : (Math.sin(clock.elapsedTime * 4.6) + 1) / 2;

    if (groupRef.current) {
      if (!reducedMotion) {
        groupRef.current.rotation.y += 0.006;
      }
      groupRef.current.scale.setScalar(event === 'idle' ? 0.9 + pulse * 0.04 : 1.04 + pulse * 0.1);
    }

    if (ringRef.current) {
      ringRef.current.opacity = event === 'idle' ? 0.1 + pulse * 0.08 : 0.32 + pulse * 0.24;
      ringRef.current.emissiveIntensity = event === 'hot-dice' || event === 'win' ? 1.2 + pulse * 0.8 : 0.55;
    }

    if (smokeRef.current) {
      smokeRef.current.opacity = event === 'bust' ? 0.22 + pulse * 0.12 : 0;
    }
  });

  const color = getEventColor(event);

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.55, 0.018, 4, 44]} />
        <meshStandardMaterial
          ref={ringRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.8}
          transparent
          opacity={0.16}
        />
      </mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 18]} />
        <meshStandardMaterial
          ref={smokeRef}
          color="#351116"
          emissive="#5f111f"
          emissiveIntensity={0.35}
          transparent
          opacity={0}
        />
      </mesh>
      <EventParticles event={event} />
    </group>
  );
}

function EventParticles({ event }: { event: VisualEvent }) {
  if (event === 'idle' || event === 'bank' || event === 'win') return null;

  const hotDice = event === 'hot-dice';
  const color = hotDice ? '#ef4444' : '#8f1d2c';
  const secondaryColor = hotDice ? '#67e8f9' : '#3a1116';
  const radius = hotDice ? 1.8 : 1.35;

  return (
    <group position={[0, 0.14, 0]}>
      {Array.from({ length: hotDice ? 12 : 9 }, (_, index) => {
        const angle = (index / (hotDice ? 12 : 9)) * Math.PI * 2;
        const distance = radius + (index % 3) * 0.18;
        const x = Math.cos(angle) * distance;
        const z = Math.sin(angle) * distance;

        return (
          <mesh key={index} position={[x, 0.02 + (index % 2) * 0.04, z]} rotation={[-Math.PI / 2, 0, angle]}>
            <boxGeometry args={[hotDice ? 0.22 : 0.16, hotDice ? 0.035 : 0.028, 0.012]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? color : secondaryColor}
              emissive={index % 2 === 0 ? color : secondaryColor}
              emissiveIntensity={hotDice ? 0.9 : 0.42}
              transparent
              opacity={hotDice ? 0.72 : 0.46}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function getEventColor(event: VisualEvent): string {
  switch (event) {
    case 'bank':
      return '#d4af37';
    case 'bust':
      return '#8f1d2c';
    case 'hot-dice':
      return '#ef4444';
    case 'win':
      return '#67e8f9';
    case 'idle':
      return '#4fc6de';
  }
}
