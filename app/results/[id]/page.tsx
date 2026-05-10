'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { getMootDetails } from '@lib/moots/getMootDetails';
import { useMootStore } from '@store/useMootStore';
import { getMockEvaluation } from '@lib/mocks';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { ScoreCard } from '@components/ui/ScoreCard';

export default function ResultsPage() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id ?? '';
  const router = useRouter();
  const score = useMootStore((state) => state.score);
  const selectedSide = useMootStore((state) => state.selectedSide);
  const transcript = useMootStore((state) => state.transcript);
  const resetCourtroom = useMootStore((state) => state.resetCurrentSession);

  const moot = useMemo(() => (id ? getMootDetails(id) : undefined), [id]);
  const evaluation = getMockEvaluation();

  if (!moot) {
    return (
      <div className="py-24 text-center text-white">
        <p className="text-xl font-semibold">Result unavailable.</p>
        <p className="mt-3 text-white/70">Please select a moot and try again.</p>
        <Link href="/moots" className="mt-6 inline-flex items-center justify-center rounded-full border border-transparent bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-white/10">
          Return
        </Link>
      </div>
    );
  }

  return (
    <main className="grid gap-10 py-8 text-white">
      <div className="grid gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-panel backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-court-gold/80">Final Evaluation</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">{moot.title}</h1>
            <p className="mt-2 text-white/70">{selectedSide ?? 'Petitioner / Respondent'} performance summary and courtroom insight.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => {
              resetCourtroom();
              router.push('/');
            }}>
              Return Home
            </Button>
            <Button onClick={() => {
              resetCourtroom();
              router.push('/moots');
            }}>
              Retry Moot
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <Card className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-court-gold/80">Overall Score</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">{score.total}/100</h2>
              </div>
              <span className="rounded-full bg-court-gold/15 px-4 py-2 text-sm text-court-gold">{selectedSide ?? 'Side not selected'}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="p-5">
                <h3 className="text-lg font-semibold text-white">Strengths</h3>
                <ul className="mt-4 space-y-3 text-white/75">
                  {evaluation.strengths.map((strength) => (
                    <li key={strength} className="rounded-3xl border border-white/10 bg-black/30 p-4">
                      {strength}
                    </li>
                  ))}
                </ul>
              </Card>
              <Card className="p-5">
                <h3 className="text-lg font-semibold text-white">Weaknesses</h3>
                <ul className="mt-4 space-y-3 text-white/75">
                  {evaluation.weaknesses.map((weakness) => (
                    <li key={weakness} className="rounded-3xl border border-white/10 bg-black/30 p-4">
                      {weakness}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-xl font-semibold text-white">Transcript Preview</h3>
            <div className="space-y-3 text-sm text-white/75">
              {transcript.slice(-4).map((entry, index) => (
                <div key={`${entry.timestamp}-${index}`} className="rounded-3xl border border-white/10 bg-black/30 p-4">
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/50">
                    <span>{entry.speaker}</span>
                    <span>{entry.timestamp}</span>
                  </div>
                  <p className="mt-2 leading-6">{entry.message}</p>
                </div>
              ))}
              {transcript.length === 0 ? <p className="text-white/60">No arguments recorded during this session.</p> : null}
            </div>
          </Card>
        </div>

        <aside className="space-y-6">
          {Object.entries(evaluation.categoryBreakdown).map(([category, value]) => {
            const max = category === 'Clarity' || category === 'Structure' ? 20 : 25;
            return <ScoreCard key={category} title={category} value={value} max={max} />;
          })}
        </aside>
      </div>
    </main>
  );
}
