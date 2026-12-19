import { useRef } from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';

type SettingsModalProps = {
  onClose: () => void;
};

export function SettingsModal({ onClose }: SettingsModalProps) {
  const {
    animationSpeed,
    resolution,
    setResolution,
    musicVolume,
    reducedMotion,
    tapToRoll,
    setTapToRoll,
    setAnimationSpeed,
    setMusicVolume,
    setReducedMotion,
    setSfxVolume,
    sfxVolume,
  } = useSettingsStore();

  return (
    <div className="nox-modal-backdrop fixed inset-0 z-30 grid place-items-center bg-black/78 px-4 backdrop-blur-sm">
      <section className="folio preferences">
        <h2>Settings</h2>
        <div className="rule" aria-hidden="true">
          ✦
        </div>
        <div className="nox-settings-body grid gap-5 text-left">
          <RangeSetting label="Music Volume" tone="music" value={musicVolume} onChange={setMusicVolume} />
          <RangeSetting label="SFX Volume" tone="sfx" value={sfxVolume} onChange={setSfxVolume} />

          <div className="rule" aria-hidden="true">
            ✦
          </div>
          <div className="choice-row" role="group" aria-label="3D Resolution">
            <span className="nox-kicker">3D Resolution</span>
            <div className="mt-3 flex flex-wrap gap-2">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  aria-pressed={resolution === n}
                  className={resolution === n ? 'nox-chip nox-chip-active' : 'nox-chip'}
                  onClick={() => setResolution(n)}
                >
                  {['Low', 'High', 'Max'][n - 1]}
                </button>
              ))}
            </div>
          </div>
          <div className="choice-row" role="group" aria-label="Animation Speed">
            <span className="nox-kicker">Animation Speed</span>
            <div className="mt-3 flex gap-2">
              {(['normal', 'fast'] as const).map((speed) => (
                <button
                  key={speed}
                  className={`nox-chip ${animationSpeed === speed ? 'nox-chip-active' : ''}`}
                  type="button"
                  onClick={() => setAnimationSpeed(speed)}
                >
                  {speed === 'normal' ? 'Normal' : 'Fast'}
                </button>
              ))}
            </div>
          </div>

          <div className="toggles">
            <label className="tap-option">
              <span>Tap Table to Roll</span>
              <input
                type="checkbox"
                className="nox-checkbox"
                checked={tapToRoll}
                onChange={(event) => setTapToRoll(event.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between gap-4 rounded-sm border border-[#6f4a2a]/80 bg-black/40 px-4 py-3 text-sm text-[#d9c6a1]">
              <span>
                <span className="block font-semibold text-[#ffe4a8]">Reduced Motion</span>
                <span className="text-[#b99a65]">Limit non-essential motion effects.</span>
              </span>
              <input
                aria-label="Reduced Motion"
                checked={reducedMotion}
                className="nox-checkbox"
                type="checkbox"
                onChange={(event) => setReducedMotion(event.target.checked)}
              />
            </label>
          </div>
        </div>
        <InstallHelp />
        <button className="seal red" onClick={onClose} aria-label="Close settings">
          Done
        </button>
      </section>
    </div>
  );
}

type RangeSettingProps = {
  label: string;
  tone: 'music' | 'sfx';
  value: number;
  onChange: (value: number) => void;
};

function RangeSetting({ label, tone, value, onChange }: RangeSettingProps) {
  return (
    <label className="volume">
      <span className="nox-kicker">{label}</span>
      <div className="mt-3 flex items-center gap-3">
        <input
          aria-label={label}
          className={`nox-range ${tone === 'sfx' ? 'nox-range-sfx' : ''}`}
          max={1}
          min={0}
          step={0.05}
          type="range"
          style={{ backgroundSize: 100 * value + '% 100%' }}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="w-12 text-right text-sm font-semibold text-[#fff0c4]">
          {Math.round(value * 100)}%
        </span>
      </div>
    </label>
  );
}

function InstallHelp() {
  const dialog = useRef<HTMLDialogElement>(null);
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone ||
    window.matchMedia?.('(display-mode: standalone)').matches;
  if (standalone || (!apple && !/Android/.test(navigator.userAgent))) return null;

  return (
    <>
      <button className="seal install-help" onClick={() => dialog.current?.showModal()}>
        Install App
      </button>
      <dialog ref={dialog} className="folio install-guide" aria-labelledby="install-title">
        <h2 id="install-title">Install NoX Dice</h2>
        <img src="/icons/nox-180.png" width="70" height="70" alt="" />
        <ol>
          <li>
            Tap <strong>{apple ? 'Share' : 'Menu (⋮)'}</strong> in your browser.
          </li>
          <li>
            Choose <strong>Add to Home Screen</strong>.
          </li>
          {apple && (
            <li>
              Turn on <strong>Open as Web App</strong> if shown.
            </li>
          )}
          <li>
            Tap <strong>{apple ? 'Add' : 'Install'}</strong> and launch NoX Dice from its icon.
          </li>
        </ol>
        <button className="seal red" onClick={() => dialog.current?.close()}>
          Got it
        </button>
      </dialog>
    </>
  );
}
