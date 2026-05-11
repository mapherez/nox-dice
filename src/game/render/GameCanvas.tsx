import { Canvas } from '@react-three/fiber';
import type { Die, PlayerId } from '../core/types';
import type { AnimationSpeed } from '../store/useSettingsStore';
import type { VisualEvent } from './effects/visualEvents';
import { DiceTableScene } from './scene/DiceTableScene';

type GameCanvasProps = {
  activePlayer: PlayerId;
  animationSpeed: AnimationSpeed;
  canSelectDice: boolean;
  dice: Die[];
  onToggleDie: (dieId: string) => void;
  reducedMotion: boolean;
  visualEvent: VisualEvent;
};

export function GameCanvas({
  activePlayer,
  animationSpeed,
  canSelectDice,
  dice,
  onToggleDie,
  reducedMotion,
  visualEvent,
}: GameCanvasProps) {
  return (
    <Canvas
      camera={{ position: [0, 5.8, 7.2], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: false, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
      shadows
      style={{ background: 'transparent' }}
    >
      <DiceTableScene
        activePlayer={activePlayer}
        animationSpeed={animationSpeed}
        canSelectDice={canSelectDice}
        dice={dice}
        onToggleDie={onToggleDie}
        reducedMotion={reducedMotion}
        visualEvent={visualEvent}
      />
    </Canvas>
  );
}
