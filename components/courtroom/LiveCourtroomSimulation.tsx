'use client';

import { Activity, Gavel, GitBranch, Pause, Play, Radio, StepForward, TimerReset } from 'lucide-react';
import type { ReactNode } from 'react';
import type { BenchMember, TranscriptEntry } from '@types';
import { useRealtimeCourtroom } from '@hooks/useRealtimeCourtroom';
import { Button } from '@components/ui/Button';

interface LiveCourtroomSimulationProps {
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  bench: BenchMember[];
  transcript: TranscriptEntry[];
  latestArgument?: string;
  elapsedSeconds: number;
  streamingActive: boolean;
}

const pct = (value: number) => `${Math.round(value * 100)}%`;

export function LiveCourtroomSimulation(props: LiveCourtroomSimulationProps) {
  const simulation = useRealtimeCourtroom(props);
  const { state, events, transcriptFragments } = simulation;

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-court-gold/80">Real-Time Courtroom</p>
          <h2 className="mt-2 text-xl font-semibold text-white">Hearing Dynamics</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={simulation.isRunning ? simulation.pause : simulation.start}>
            {simulation.isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button variant="secondary" onClick={simulation.step}>
            <StepForward className="h-4 w-4" />
          </Button>
          <span className="inline-flex items-center gap-2 rounded-full bg-court-gold/15 px-3 py-2 text-xs uppercase tracking-[0.22em] text-court-gold">
            <Radio className="h-3.5 w-3.5" />
            {state.phase}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric icon={<Activity className="h-4 w-4" />} label="Pressure" value={pct(state.proceduralPressure)} />
            <Metric icon={<Gavel className="h-4 w-4" />} label="Engagement" value={pct(state.engagement)} />
            <Metric icon={<TimerReset className="h-4 w-4" />} label="Volatility" value={pct(state.volatility)} />
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Event Stream</p>
              <span className="text-xs text-white/50">{state.activeJudge}</span>
            </div>
            <div className="space-y-3">
              {events.length === 0 ? (
                <p className="text-sm text-white/55">Awaiting first courtroom event.</p>
              ) : (
                events.map((event) => (
                  <div key={event.id} className="border-l-2 border-court-gold/50 pl-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs uppercase tracking-[0.2em] text-court-gold">{event.type.replace(/_/g, ' ')}</p>
                      <span className="text-xs text-white/45">{event.timestamp} · {pct(event.probability)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-white/75">{event.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
              <GitBranch className="h-4 w-4 text-court-gold" />
              Branch Probabilities
            </div>
            <div className="space-y-3">
              {state.branches.slice(0, 5).map((branch) => (
                <div key={branch.id}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-xs text-white/65">
                    <span>{branch.label}</span>
                    <span>{pct(branch.probability)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-court-gold"
                      style={{ width: pct(branch.probability) }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <p className="mb-3 text-sm font-semibold text-white">Parallel Transcript</p>
            <div className="space-y-3">
              {transcriptFragments.length === 0 ? (
                <p className="text-sm text-white/55">No fragments yet.</p>
              ) : (
                transcriptFragments.map((fragment) => (
                  <div key={fragment.eventId} className="rounded-2xl bg-white/[0.04] p-3">
                    <div className="flex items-center justify-between text-xs text-white/50">
                      <span className="font-semibold text-white/80">{fragment.speaker}</span>
                      <span>{fragment.timestamp}</span>
                    </div>
                    <p className="mt-1 text-sm leading-5 text-white/70">{fragment.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
      <div className="mb-3 flex items-center justify-between text-court-gold">
        {icon}
        <span className="text-xs uppercase tracking-[0.2em] text-white/50">{label}</span>
      </div>
      <p className="text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
