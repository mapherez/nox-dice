import { useSettingsStore } from '../../store/useSettingsStore';

type SettingsModalProps = {
  onClose: () => void;
};

export function SettingsModal({ onClose }: SettingsModalProps) {
  const {
    animationSpeed,
    musicVolume,
    reducedMotion,
    setAnimationSpeed,
    setMusicVolume,
    setReducedMotion,
    setSfxVolume,
    sfxVolume,
  } = useSettingsStore();

  return (
    <div className="nox-modal-backdrop fixed inset-0 z-30 grid place-items-center bg-black/78 px-4 backdrop-blur-sm">
      <section className="nox-panel nox-ornate-panel nox-modal-panel nox-settings-panel shadow-2xl shadow-black/70">
        <button
          className="nox-icon-button nox-modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close settings"
        >
          X
        </button>

        <div className="nox-panel-heading">
          <p className="nox-kicker">Table Settings</p>
          <h2 className="nox-title mt-2 text-6xl font-black text-[#d9c6a1]">Controls</h2>
        </div>

        <div className="nox-settings-body grid gap-5 text-left">
          <RangeSetting
            label="Music Volume"
            tone="music"
            value={musicVolume}
            onChange={setMusicVolume}
          />
          <RangeSetting label="SFX Volume" tone="sfx" value={sfxVolume} onChange={setSfxVolume} />

          <fieldset>
            <legend className="nox-kicker">Animation Speed</legend>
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
          </fieldset>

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
    <label className="block">
      <span className="nox-kicker">{label}</span>
      <div className="mt-3 flex items-center gap-3">
        <input
          aria-label={label}
          className={`nox-range ${tone === 'sfx' ? 'nox-range-sfx' : ''}`}
          max={1}
          min={0}
          step={0.05}
          type="range"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="w-12 text-right text-sm font-semibold text-[#fff0c4]">
          {Math.round(value * 100)}
        </span>
      </div>
    </label>
  );
}
