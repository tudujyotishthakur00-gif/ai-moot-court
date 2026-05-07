interface ScoreCardProps {
  title: string;
  value: number;
  max?: number;
}

export function ScoreCard({ title, value, max = 25 }: ScoreCardProps) {
  const percentage = max > 0 ? Math.round((value / max) * 100) : 0;
  const normalizedPercentage = Math.min(100, Math.max(0, percentage));

  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 shadow-panel backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-court-gold/80">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
        </div>
        <span className="text-sm text-white/70">{normalizedPercentage}%</span>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-court-gold to-[#f7e7b0]"
          style={{ width: `${normalizedPercentage}%` }}
        />
      </div>
    </div>
  );
}
