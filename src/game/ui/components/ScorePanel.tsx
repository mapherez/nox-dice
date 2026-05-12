type ScorePanelProps = {
  active?: boolean;
  align?: 'left' | 'right';
  label: string;
  score: number;
};

export function ScorePanel({ active = false, align = 'left', label, score }: ScorePanelProps) {
  return (
    <section
      className={`nox-panel nox-score-frame min-w-0 px-3 py-2 shadow-lg shadow-black/30 sm:px-5 sm:py-3 ${
        active ? 'border-amber-500 bg-red-950/45 shadow-amber-950/30' : 'border-stone-700/80 bg-black/65'
      } ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <p className="nox-kicker">{label}</p>
      <p className="text-2xl font-black text-[#fff0c4] sm:text-3xl" data-testid={`${label.toLowerCase()}-score`}>
        {score}
      </p>
    </section>
  );
}
