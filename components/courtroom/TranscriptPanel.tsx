import type { TranscriptEntry } from '@types';

interface TranscriptPanelProps {
  items: TranscriptEntry[];
}

export function TranscriptPanel({ items }: TranscriptPanelProps) {
  return (
    <div className="flex h-full flex-col rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-panel backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-court-gold/80">Transcript</p>
          <h2 className="text-lg font-semibold text-white">Live Stream</h2>
        </div>
        <span className="rounded-full bg-court-gold/15 px-3 py-1 text-xs text-court-gold">{items.length} entries</span>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto pr-2">
        {items.map((entry, index) => (
          <div key={`${entry.timestamp}-${index}`} className="rounded-3xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3 text-sm text-white/70">
              <span className="font-semibold text-white">
                {entry.speaker === 'Judge' && entry.judgeName ? entry.judgeName : entry.speaker}
              </span>
              <span>{entry.timestamp}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-white/80">{entry.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
