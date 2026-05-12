import { useState } from 'react';
import gameBackgroundUrl from '../../../assets/ui/game-background-generated.png';
import type { Difficulty } from '../../core/types';
import { TARGET_SCORE_PRESETS } from '../../data/targetScores';
import { DifficultySelector } from '../components/DifficultySelector';
import { RulesModal } from '../components/RulesModal';
import { SettingsModal } from '../components/SettingsModal';
import { TargetScoreSelector } from '../components/TargetScoreSelector';

type MainMenuProps = {
  difficulty: Difficulty;
  targetScore: number;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onStartGame: () => void;
  onTargetScoreChange: (targetScore: number) => void;
};

export function MainMenu({
  difficulty,
  targetScore,
  onDifficultyChange,
  onStartGame,
  onTargetScoreChange,
}: MainMenuProps) {
  const [openModal, setOpenModal] = useState<'rules' | 'settings' | null>(null);

  return (
    <main className="nox-menu-bg relative min-h-screen overflow-hidden text-stone-100">
      <img
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
        src={gameBackgroundUrl}
      />
      <div className="nox-menu-shade absolute inset-0" />
      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-5 py-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(34rem,0.92fr)]">
          <div>
            <p className="nox-kicker">Cursed Tavern Dice</p>
            <h1 className="nox-title mt-4 text-6xl font-black tracking-normal text-[#d9c6a1] drop-shadow-[0_0_24px_rgba(216,138,61,0.28)] md:text-8xl">
              NoX Dice
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#d9c6a1]">
              Bank points against a fair CPU opponent, or risk the turn score on another
              throw across the rune-lit table.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button className="nox-button nox-button-primary" type="button" onClick={onStartGame}>
                Start Game
              </button>
              <button className="nox-button nox-button-secondary" type="button" onClick={() => setOpenModal('rules')}>
                Rules
              </button>
              <button className="nox-button nox-button-secondary" type="button" onClick={() => setOpenModal('settings')}>
                Settings
              </button>
            </div>
          </div>

          <div className="nox-panel nox-ornate-panel nox-setup-panel text-left shadow-2xl shadow-black/50">
            <div className="nox-panel-heading mb-6 border-b border-stone-700/60 pb-5">
              <p className="nox-kicker">Match Setup</p>
              <p className="mt-2 text-sm text-[#b99a65]">
                Choose a target and CPU temperament before sitting at the table.
              </p>
            </div>

            <div className="grid gap-6">
              <TargetScoreSelector
                presets={TARGET_SCORE_PRESETS}
                value={targetScore}
                onChange={onTargetScoreChange}
              />
              <DifficultySelector value={difficulty} onChange={onDifficultyChange} />
            </div>
          </div>
        </div>
      </section>

      {openModal === 'rules' ? <RulesModal onClose={() => setOpenModal(null)} /> : null}
      {openModal === 'settings' ? <SettingsModal onClose={() => setOpenModal(null)} /> : null}
    </main>
  );
}
