import { useMemo, useState } from 'react';
import { useGameSetupStore } from '../game/store/useGameSetupStore';
import { GameScreen } from '../game/ui/screens/GameScreen';
import { MainMenu } from '../game/ui/screens/MainMenu';
import { useSettingsEffects } from '../game/settings/useSettingsEffects';

type AppScreen = 'menu' | 'game';

export function App() {
  useSettingsEffects();

  const [endless, setEndless] = useState(false);
  const [screen, setScreen] = useState<AppScreen>('menu');
  const difficulty = useGameSetupStore((state) => state.difficulty);
  const targetScore = useGameSetupStore((state) => state.targetScore);
  const setDifficulty = useGameSetupStore((state) => state.setDifficulty);
  const setTargetScore = useGameSetupStore((state) => state.setTargetScore);

  const config = useMemo(
    () => ({
      targetScore,
      endless,
      difficulty,
    }),
    [difficulty, targetScore, endless],
  );

  if (screen === 'game') {
    return <GameScreen config={config} onReturnToMenu={() => setScreen('menu')} />;
  }

  return (
    <MainMenu
      difficulty={difficulty}
      targetScore={targetScore}
      onDifficultyChange={setDifficulty}
      onStartGame={(mode) => {
        setEndless(mode);
        setScreen('game');
      }}
      onTargetScoreChange={setTargetScore}
    />
  );
}
