interface TimerProps {
  seconds: number;
  label?: string;
}

export function Timer({ seconds, label = 'Session Time' }: TimerProps) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-center shadow-panel backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.32em] text-court-gold/80">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{`${minutes.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`}</p>
    </div>
  );
}
