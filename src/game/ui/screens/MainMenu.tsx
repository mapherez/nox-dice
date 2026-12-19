import { useState } from 'react';
import { Tavern } from '../components/Tavern';
import { noxAudio } from '../../audio/audioEngine';
import { useEffect } from 'react';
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
  onStartGame: (endless: boolean) => void;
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

  const [setup, setSetup] = useState(false);
  const [endless, setEndless] = useState(false);
  useEffect(() => {
    noxAudio.music(0);
  }, []);
  return (
    <main className="inn">
      <Tavern menu />
      {!setup ? (
        <section className="welcome">
          <h1>
            <img src="/tavern/Wordmark.webp" alt="NoX Dice" />
          </h1>
          <div className="rule" aria-hidden="true">
            ✦
          </div>
          <button className="seal red" onClick={() => setSetup(true)}>
            Classic
          </button>
          <button className="seal" title="Coming soon" disabled>
            Story Mode
          </button>
          <button className="seal" onClick={() => setOpenModal('settings')}>
            Settings
          </button>
          <button className="seal minor" onClick={() => setOpenModal('rules')}>
            Rules
          </button>
        </section>
      ) : (
        <section className="setup">
          <h2>Classic</h2>
          <div className="rule" aria-hidden="true">
            ✦
          </div>
          <div className="options">
            <div>
              <TargetScoreSelector
                presets={TARGET_SCORE_PRESETS}
                endless={endless}
                value={targetScore}
                onChange={(v) => {
                  setEndless(false);
                  onTargetScoreChange(v);
                }}
              />
              <button
                type="button"
                className={endless ? 'nox-chip nox-chip-active mt-2' : 'nox-chip mt-2'}
                aria-pressed={endless}
                onClick={() => setEndless((value) => !value)}
              >
                <i aria-hidden="true">{endless ? '✓' : ''}</i> Endless
              </button>
            </div>
            <DifficultySelector value={difficulty} onChange={onDifficultyChange} />
          </div>
          <p>
            {difficulty === 'hard'
              ? 'Your opponent takes calculated risks.'
              : difficulty === 'normal'
                ? 'Your opponent adapts to the score.'
                : 'Your opponent plays cautiously.'}
          </p>
          <nav>
            <button className="seal" onClick={() => setSetup(false)}>
              Back
            </button>
            <button className="seal red" onClick={() => onStartGame(endless)}>
              Start Game
            </button>
            <button className="seal" onClick={() => setOpenModal('settings')}>
              Settings
            </button>
          </nav>
        </section>
      )}
      {openModal === 'rules' ? <RulesModal onClose={() => setOpenModal(null)} /> : null}
      {openModal === 'settings' ? <SettingsModal onClose={() => setOpenModal(null)} /> : null}
    </main>
  );
}
