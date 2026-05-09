'use client';

import { useParams, useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { getMootDetails } from '@lib/moots/getMootDetails';
import { useMootStore } from '@store/useMootStore';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { TopNavbar } from '@components/ui/TopNavbar';
import type { MootDefinition } from '@lib/moots/types';

export default function MootSelectionPage() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id ?? '';
  const router = useRouter();
  const setSelectedMoot = useMootStore((state) => state.setSelectedMoot);
  const setSelectedSide = useMootStore((state) => state.setSelectedSide);

  const moot = useMemo<MootDefinition | undefined>(() => getMootDetails(id), [id]);

  if (!moot) {
    return (
      <div className="py-24 text-center text-white">
        <p className="text-xl font-semibold">Moot case not found.</p>
        <p className="mt-3 text-white/70">Please return to the moot library and choose a valid case.</p>
        <Button className="mt-6" onClick={() => router.push('/moots')}>
          Return to Moots
        </Button>
      </div>
    );
  }

  const handleSelectSide = (side: 'Petitioner' | 'Respondent') => {
    setSelectedMoot(moot.id);
    setSelectedSide(side);
   console.log('MOOT ID:', moot.id);
    console.log('SELECTED SIDE:', side);
    router.push(`/courtroom/${moot.id}`);
  };

  return (
    <main className="grid gap-10 py-8 text-white">
      <TopNavbar
        title={moot.title}
        subtitle={`Choose your side and step into the courtroom for ${moot.articles.join(', ')}`}
        backHref="/moots"
      />

      <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-6">
          <section>
            <h2 className="text-2xl font-semibold text-white">Facts</h2>
            <ul className="mt-5 space-y-3 text-white/75">
              {moot.facts.map((fact) => (
                <li key={fact} className="rounded-3xl border border-white/10 bg-black/30 p-4">
                  {fact}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-white">Issues</h2>
            <ul className="mt-5 space-y-3 text-white/75">
              {moot.issues.map((issue) => (
                <li key={issue} className="rounded-3xl border border-white/10 bg-black/30 p-4">
                  {issue}
                </li>
              ))}
            </ul>
          </section>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-court-gold/80">Constitutional Provisions</p>
              <h3 className="mt-3 text-xl font-semibold text-white">Relevant Articles</h3>
            </div>
            <div className="grid gap-3">
              {moot.provisions.map((provision) => (
                <div key={provision} className="rounded-3xl border border-white/10 bg-black/30 p-4 text-white/75">
                  {provision}
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-5">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-court-gold/80">Start Position</p>
              <h3 className="mt-3 text-xl font-semibold text-white">Select Your Side</h3>
            </div>
            <div className="grid gap-4">
              <Button variant="primary" onClick={() => handleSelectSide('Petitioner')}>
                Petitioner
              </Button>
              <Button variant="secondary" onClick={() => handleSelectSide('Respondent')}>
                Respondent
              </Button>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-xl font-semibold text-white">Bench Composition</h3>
            <div className="space-y-3 text-white/75">
              {moot.bench.map((judge) => (
                <div key={judge.name} className="rounded-3xl border border-white/10 bg-black/30 p-4">
                  <p className="font-semibold text-white">{judge.name}</p>
                  <p className="text-sm text-white/60">{judge.role} • {judge.experience}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
