import { useMemo } from 'react';
import type { Texture } from 'three';
import {
  createBackdropTexture,
  createDarkMetalTexture,
  createTableTexture,
} from '../assets/proceduralTextures';
import type { VisualEvent } from '../effects/visualEvents';

type EnvironmentProps = {
  visualEvent: VisualEvent;
};

const SCRATCHES: Array<[number, number, number, number]> = [
  [-2.4, -1.18, 0.44, -0.25],
  [-1.1, 1.38, 0.6, 0.1],
  [0.8, -1.62, 0.52, 0.35],
  [2.2, 1.12, 0.42, -0.4],
  [2.7, -0.42, 0.36, 0.22],
];

const ASH_FLECKS: Array<[number, number, number]> = [
  [-2.7, 1.08, 0.028],
  [-1.88, -0.72, 0.022],
  [-0.42, 1.72, 0.018],
  [0.35, -1.32, 0.024],
  [1.82, 0.82, 0.02],
  [2.64, -1.12, 0.026],
  [3.05, 0.38, 0.016],
];

const WAX_DROPS: Array<[number, number, number, string]> = [
  [-3.23, -1.7, 0.055, '#8b1e2e'],
  [-3.02, -1.42, 0.032, '#d9b15c'],
  [3.18, 1.64, 0.046, '#6f1724'],
  [3.42, 1.36, 0.028, '#d6b06a'],
];

export function Environment({ visualEvent }: EnvironmentProps) {
  const tableTexture = useMemo(() => createTableTexture(), []);
  const metalTexture = useMemo(() => createDarkMetalTexture(), []);
  const backdropTexture = useMemo(() => createBackdropTexture(), []);

  return (
    <group>
      <color attach="background" args={['#050406']} />
      <fog attach="fog" args={['#09070a', 7, 15]} />

      <mesh position={[0, -0.16, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.7, 16]} />
        <meshStandardMaterial color="#09070a" roughness={1} />
      </mesh>

      <mesh position={[0, -0.08, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[8.2, 5.8, 0.22]} />
        <meshStandardMaterial color="#2a1714" map={tableTexture} roughness={0.88} metalness={0.05} />
      </mesh>

      <mesh position={[0, 0.035, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.6, 5.15]} />
        <meshStandardMaterial color="#3a2118" map={tableTexture} roughness={0.94} />
      </mesh>

      <MetalTrim texture={metalTexture} />

      <mesh position={[2.35, 0.058, 1.15]} rotation={[-Math.PI / 2, 0, 0.35]}>
        <circleGeometry args={[0.42, 9]} />
        <meshStandardMaterial color="#4b1013" roughness={1} transparent opacity={0.72} />
      </mesh>

      <mesh position={[-2.15, 0.059, -1.55]} rotation={[-Math.PI / 2, 0, -0.2]}>
        <circleGeometry args={[0.32, 9]} />
        <meshStandardMaterial color="#3a1218" roughness={1} transparent opacity={0.55} />
      </mesh>

      {[-2.9, -1.45, 0, 1.45, 2.9].map((x) => (
        <mesh key={x} position={[x, 0.045, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.035, 5, 0.01]} />
          <meshStandardMaterial color="#1b0f0d" roughness={1} />
        </mesh>
      ))}

      {SCRATCHES.map(([x, z, length, rotation]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.066, z]} rotation={[-Math.PI / 2, 0, rotation]}>
          <boxGeometry args={[length, 0.016, 0.012]} />
          <meshStandardMaterial color="#6f5745" roughness={1} transparent opacity={0.5} />
        </mesh>
      ))}

      {ASH_FLECKS.map(([x, z, radius]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.069, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[radius, 5]} />
          <meshStandardMaterial color="#a59a8e" roughness={1} transparent opacity={0.44} />
        </mesh>
      ))}

      {WAX_DROPS.map(([x, z, radius, color]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.071, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[radius, 7]} />
          <meshStandardMaterial color={color} roughness={1} transparent opacity={0.72} />
        </mesh>
      ))}

      <RuneMark position={[-2.95, 0.055, 1.75]} />
      <RuneMark position={[2.95, 0.055, -1.75]} rotation={Math.PI} />
      <EventWash event={visualEvent} />
      <Candle position={[-3.65, 0.26, -2.05]} />
      <Candle position={[3.65, 0.22, 2.02]} />
      <BackgroundProps backdropTexture={backdropTexture} metalTexture={metalTexture} />
    </group>
  );
}

type ScenePropProps = {
  position: [number, number, number];
  rotation?: number;
};

function MetalTrim({ texture }: { texture: Texture }) {
  return (
    <group>
      {[
        [0, -2.72, 8.25, 0.08],
        [0, 2.72, 8.25, 0.08],
        [-4.05, 0, 0.08, 5.55],
        [4.05, 0, 0.08, 5.55],
      ].map(([x, z, width, depth]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.082, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[width, depth, 0.022]} />
          <meshStandardMaterial color="#342e27" map={texture} roughness={0.72} metalness={0.36} />
        </mesh>
      ))}
      {[
        [-3.84, -2.48],
        [3.84, -2.48],
        [-3.84, 2.48],
        [3.84, 2.48],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, 0.102, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.09, 6]} />
          <meshStandardMaterial color="#7a6442" roughness={0.7} metalness={0.48} />
        </mesh>
      ))}
    </group>
  );
}

function RuneMark({ position, rotation = 0 }: ScenePropProps) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.012, 4, 24]} />
        <meshStandardMaterial color="#4fc6de" emissive="#0d5d6c" emissiveIntensity={0.8} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
        <boxGeometry args={[0.62, 0.026, 0.012]} />
        <meshStandardMaterial color="#4fc6de" emissive="#0d5d6c" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

function Candle({ position }: ScenePropProps) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.12, 0.15, 0.45, 8]} />
        <meshStandardMaterial color="#6e5140" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <coneGeometry args={[0.09, 0.22, 8]} />
        <meshStandardMaterial color="#ffd37a" emissive="#e3692f" emissiveIntensity={1.8} />
      </mesh>
      <pointLight color="#ffb45f" intensity={1.4} distance={4} position={[0, 0.45, 0]} />
    </group>
  );
}

function EventWash({ event }: { event: VisualEvent }) {
  if (event === 'idle') return null;

  const color = event === 'bust' ? '#5f111f' : event === 'bank' ? '#d4af37' : event === 'win' ? '#67e8f9' : '#ef4444';

  return (
    <mesh position={[0, 0.071, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[3.25, 18]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} transparent opacity={0.12} />
    </mesh>
  );
}

function BackgroundProps({
  backdropTexture,
  metalTexture,
}: {
  backdropTexture: Texture;
  metalTexture: Texture;
}) {
  return (
    <group position={[0, 0.06, -3.12]}>
      <mesh position={[0, 1.05, -0.16]}>
        <boxGeometry args={[7.4, 1.8, 0.08]} />
        <meshStandardMaterial color="#111018" map={backdropTexture} roughness={1} />
      </mesh>

      <mesh position={[0, 0.35, -0.04]}>
        <boxGeometry args={[6.7, 0.45, 0.12]} />
        <meshStandardMaterial color="#100b0e" map={backdropTexture} roughness={1} />
      </mesh>

      {[-2.85, -2.48, 2.42, 2.78].map((x, index) => (
        <Bottle key={x} color={index % 2 === 0 ? '#172029' : '#2b1820'} position={[x, 0.42 + index * 0.05, 0]} />
      ))}

      <LowPolySkull position={[-1.85, 0.42, 0.02]} />
      <HangingCharm position={[1.82, 1.0, 0.02]} texture={metalTexture} />
      <Chain position={[2.9, 1.08, 0.02]} texture={metalTexture} />
      <Banner position={[-0.15, 0.98, 0.03]} />
    </group>
  );
}

function Bottle({ color, position }: { color: string; position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.09, 0.13, 0.7, 7]} />
        <meshStandardMaterial color={color} roughness={0.92} transparent opacity={0.48} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.22, 6]} />
        <meshStandardMaterial color="#0f1518" roughness={0.92} transparent opacity={0.48} />
      </mesh>
    </group>
  );
}

function LowPolySkull({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.22, 7, 5]} />
        <meshStandardMaterial color="#6f6250" roughness={0.9} transparent opacity={0.58} />
      </mesh>
      <mesh position={[-0.07, 0.04, 0.18]}>
        <sphereGeometry args={[0.034, 5, 4]} />
        <meshStandardMaterial color="#080605" roughness={1} transparent opacity={0.72} />
      </mesh>
      <mesh position={[0.07, 0.04, 0.18]}>
        <sphereGeometry args={[0.034, 5, 4]} />
        <meshStandardMaterial color="#080605" roughness={1} transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, -0.15, 0.02]}>
        <boxGeometry args={[0.22, 0.13, 0.12]} />
        <meshStandardMaterial color="#5c5041" roughness={1} transparent opacity={0.58} />
      </mesh>
    </group>
  );
}

function HangingCharm({ position, texture }: { position: [number, number, number]; texture: Texture }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.025, 0.38, 0.018]} />
        <meshStandardMaterial color="#4d4538" map={texture} roughness={0.72} metalness={0.4} transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.28, 0.025, 0.018]} />
        <meshStandardMaterial color="#2d8290" emissive="#0d5d6c" emissiveIntensity={0.22} transparent opacity={0.58} />
      </mesh>
      <mesh rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.28, 0.025, 0.018]} />
        <meshStandardMaterial color="#2d8290" emissive="#0d5d6c" emissiveIntensity={0.22} transparent opacity={0.58} />
      </mesh>
    </group>
  );
}

function Chain({ position, texture }: { position: [number, number, number]; texture: Texture }) {
  return (
    <group position={position}>
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} position={[0, 0.16 - index * 0.13, 0]} rotation={[0, 0, index % 2 === 0 ? 0 : Math.PI / 2]}>
          <torusGeometry args={[0.055, 0.01, 4, 10]} />
          <meshStandardMaterial color="#4d4538" map={texture} roughness={0.7} metalness={0.45} transparent opacity={0.56} />
        </mesh>
      ))}
    </group>
  );
}

function Banner({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[0.64, 0.58, 0.03]} />
        <meshStandardMaterial color="#351116" roughness={1} transparent opacity={0.42} />
      </mesh>
      <mesh position={[0, -0.04, 0.025]}>
        <boxGeometry args={[0.46, 0.035, 0.012]} />
        <meshStandardMaterial color="#8b6f2d" emissive="#6f4a14" emissiveIntensity={0.08} transparent opacity={0.58} />
      </mesh>
    </group>
  );
}
