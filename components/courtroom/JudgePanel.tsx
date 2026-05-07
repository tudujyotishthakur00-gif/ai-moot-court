import { CircleDot, UserCircle2 } from 'lucide-react';
import type { BenchMember } from '@types';

interface JudgePanelProps {
  bench: BenchMember[];
}

export function JudgePanel({ bench }: JudgePanelProps) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-court-gold/80">Judges</p>
          <h2 className="text-xl font-semibold text-white">Bench</h2>
        </div>
        <CircleDot className="h-6 w-6 text-court-gold" />
      </div>
      <div className="space-y-4">
        {bench.map((judge) => (
          <div key={judge.name} className="flex items-center gap-4 rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-court-gold">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold text-white">{judge.name}</p>
              <p className="text-xs text-white/60">{judge.role}</p>
            </div>
            <span className="ml-auto rounded-full bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.24em] text-white/70">
              {judge.experience}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
