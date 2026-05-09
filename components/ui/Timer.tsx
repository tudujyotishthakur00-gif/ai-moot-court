interface TimerProps {
  seconds: number;
  label?: string;
  warningThreshold?: number;
  size?: 'md' | 'sm';
}

export function Timer({ seconds, label = 'Session Time', warningThreshold = 540, size = 'md' }: TimerProps) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;

  const isWarning = seconds >= warningThreshold;

  const containerClasses = isWarning
    ? 'border-red-500/40 bg-red-900/20'
    : 'border-white/10 bg-white/5';

  const labelClasses = isWarning ? 'text-red-300' : 'text-court-gold/80';

  const timeClasses = isWarning ? 'text-red-200' : 'text-white';

  const isSmall = size === 'sm';
  const paddingClass = isSmall ? 'p-2' : 'p-4';
  const labelSizeClass = isSmall ? 'text-[10px] tracking-[0.2em]' : 'text-xs tracking-[0.32em]';
  const timeSizeClass = isSmall ? 'text-2xl' : 'text-3xl';
  const marginTopClass = isSmall ? 'mt-2' : 'mt-3';

  return (
    <div
      className={`rounded-3xl border text-center shadow-panel backdrop-blur-xl transition-colors duration-300 ${containerClasses} ${paddingClass}`}
    >
      <p className={`uppercase transition-colors duration-300 ${labelClasses} ${labelSizeClass}`}>{label}</p>
      <p className={`font-semibold transition-colors duration-300 ${timeClasses} ${timeSizeClass} ${marginTopClass}`}>{`${minutes
        .toString()
        .padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`}</p>
    </div>
  );
}
