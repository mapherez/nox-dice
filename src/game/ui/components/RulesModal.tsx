import { useState } from 'react';
import { scoreGroup, scoreSelectedDice } from '../../core/scoring';
import { DICE_FACES } from '../../data/diceFaces';

const chapters = ['How to Play', 'Scoring', 'Try a Roll'] as const;
const example = [2, 2, 2, 1, 5, 4] as const;

export function RulesModal({ onClose }: { onClose: () => void }) {
  const [chapter, setChapter] = useState<(typeof chapters)[number]>('How to Play');
  return (
    <div className="nox-modal-backdrop fixed inset-0 z-30 grid place-items-center bg-black/78 px-4 backdrop-blur-sm">
      <section className="folio rulebook" role="dialog" aria-modal="true" aria-label="Game rules">
        <h2>NoX Dice</h2>
        <div className="chapters" role="group" aria-label="Rulebook chapters">
          {chapters.map((name) => (
            <button
              key={name}
              className={chapter === name ? 'seal red' : 'seal'}
              aria-pressed={chapter === name}
              onClick={() => setChapter(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div key={chapter} className="rule-pages" tabIndex={0} role="region" aria-label={chapter}>
          {chapter === 'How to Play' ? <HowToPlay /> : chapter === 'Scoring' ? <Scoring /> : <Practice />}
        </div>
        <button className="seal red" onClick={onClose} aria-label="Close rules">
          Done
        </button>
      </section>
    </div>
  );
}

function HowToPlay() {
  return (
    <div className="rule-columns">
      <div>
        <h3>Race to the target</h3>
        <p>Take turns with the CPU. First to bank the target score or more wins.</p>
        <h3>1. Roll &amp; choose</h3>
        <p>
          Roll all six dice. Read the top faces. Tap a <strong>1</strong> for 100 points, a <strong>5</strong>{' '}
          for 50, or three or more matching dice. Tap again to deselect.
        </p>
        <h3>2. Keep</h3>
        <p>
          Choose at least one scoring die or group. Every die you select must score. Press{' '}
          <strong>Keep</strong> to set them aside and add their points to <strong>At stake</strong>.
        </p>
      </div>
      <div>
        <h3>3. Bank or roll again?</h3>
        <p>
          <strong>Bank Points</strong> saves everything at stake and ends your turn. Even 50 points is enough
          to bank.
        </p>
        <p>
          <strong>Roll</strong> throws the remaining dice. You must keep a new score before you can bank
          again.
        </p>
        <h3>Bust</h3>
        <p>
          Roll no 1, no 5 and no matching group of three or more? Your turn ends. You lose everything at
          stake. Banked points stay safe.
        </p>
        <h3>Hot Dice</h3>
        <p>
          Use up all six dice in one or more rolls and all six return. Bank now or roll all six with your
          points still at stake. This can happen again in the same turn.
        </p>
        <p>
          <strong>Endless</strong> has no target. Choose Leave Match, then Concede to finish.
        </p>
      </div>
    </div>
  );
}

function Scoring() {
  return (
    <div className="rule-columns">
      <div>
        <h3>Matching dice in one roll</h3>
        <table aria-label="Points by face and number of matching dice">
          <thead>
            <tr>
              <th>Face</th>
              {DICE_FACES.map((n) => (
                <th key={n}>{n}×</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DICE_FACES.map((face) => (
              <tr key={face}>
                <th scope="row">{face}</th>
                {DICE_FACES.map((count) => (
                  <td key={count}>{scoreGroup(face, count) || '–'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Read across the row for the face you rolled. A dash means you can’t keep that many on their own.
        </p>
      </div>
      <div>
        <h3>Count each die once</h3>
        <p>Three 1s score 1,000 in total. Each extra match doubles the group. Four 1s score 2,000.</p>
        <p>
          Add separate groups together. Three 2s and three 5s earn 200 + 500 = <strong>700</strong>.
        </p>
        <h3>Only this roll counts</h3>
        <p>
          Keep three 2s for 200, then roll another 2. That lone 2 scores nothing. It can’t join the dice you
          set aside.
        </p>
        <h3>No special bonuses</h3>
        <p>
          A straight from 1 to 6 earns <strong>150</strong> if you keep just the 1 and 5. Three pairs of 2s,
          4s and 6s are a bust. A full house earns only the usual points for its dice.
        </p>
      </div>
    </div>
  );
}

function Practice() {
  const [picked, setPicked] = useState<number[]>([]);
  const faces = picked.map((i) => example[i]);
  const { valid, score } = scoreSelectedDice(faces);
  const left = example.length - picked.length;
  const hint = faces.includes(4)
    ? 'Remove the 4. A single 4 earns nothing.'
    : !valid
      ? 'Select all three 2s for 200, or remove the 2s and try the 1 or 5.'
      : 'Keep these dice to put ' +
        score +
        ' at stake. Bank it or roll ' +
        (left === 1 ? 'the last die.' : 'the remaining ' + left + ' dice.');
  return (
    <div className="practice">
      <h3>What would you keep?</h3>
      <p>Tap the dice to try a selection. This practice roll won’t affect your game.</p>
      <div className="practice-dice">
        {example.map((face, i) => (
          <button
            key={i}
            aria-label={'Die ' + (i + 1) + ', face ' + face}
            aria-pressed={picked.includes(i)}
            onClick={() => setPicked((ids) => (ids.includes(i) ? ids.filter((id) => id !== i) : [...ids, i]))}
          >
            <svg viewBox="0 0 36 36" aria-hidden="true">
              {[[4], [2, 6], [], [0, 2, 6, 8], [0, 2, 4, 6, 8]][face - 1].map((pos) => (
                <circle
                  key={pos}
                  cx={9 + 9 * (pos % 3)}
                  cy={9 + 9 * Math.floor(pos / 3)}
                  r="3.15"
                  fill="currentColor"
                />
              ))}
            </svg>
          </button>
        ))}
      </div>
      <div className="practice-result" role="status">
        <strong>
          {!picked.length ? 'Try the three 2s' : valid ? '+' + score + ' points' : 'Keep unavailable'}
        </strong>
        <p>{!picked.length ? 'Then add the 1 and 5. Can you reach 350?' : hint}</p>
      </div>
      <p>
        Keep just the 1 for <strong>100</strong> and roll five dice, or keep the three 2s, the 1 and the 5 for{' '}
        <strong>350</strong>. With only one die left, a 1 or 5 saves you. Anything else costs you all 350.
      </p>
    </div>
  );
}
