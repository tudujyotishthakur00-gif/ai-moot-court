'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CASE_LEVELS } from '@/data/levels';
import { Moot } from '@/data/moots';

// A simple skeleton loader component
const CaseCardSkeleton = () => (
  <div className="bg-court-surface/50 border border-court-panel rounded-xl p-6 animate-pulse">
    <div className="h-6 bg-court-muted/20 rounded w-3/4 mb-3"></div>
    <div className="h-4 bg-court-muted/20 rounded w-full mb-4"></div>
    <div className="h-4 bg-court-muted/20 rounded w-1/2"></div>
  </div>
);

export default function MootsPage() {
  const [moots, setMoots] = useState<Moot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMoots() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch('/api/moots');
        if (!response.ok) {
          throw new Error(`Failed to fetch moots: ${response.statusText}`);
        }
        const data = await response.json();
        setMoots(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      } finally {
        setLoading(false);
      }
    }
    fetchMoots();
  }, []);

  const renderContent = () => {
    if (loading) {
      return CASE_LEVELS.map(level => (
        <section key={level.id} className="mb-12">
          <h2 className="text-3xl font-bold text-court-gold mb-6">{level.level}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CaseCardSkeleton />
            <CaseCardSkeleton />
          </div>
        </section>
      ));
    }

    if (error) {
      return (
        <div className="bg-red-900/50 border border-red-700 text-red-200 rounded-xl p-6 text-center">
          <h2 className="text-2xl font-bold mb-2">Failed to Load Cases</h2>
          <p>{error}</p>
        </div>
      );
    }

    if (moots.length === 0) {
        return (
            <div className="bg-court-surface border border-court-panel text-court-muted rounded-xl p-6 text-center">
                <h2 className="text-2xl font-bold mb-2">No Cases Available</h2>
                <p>There are currently no moot court cases to display. Please check back later.</p>
            </div>
        );
    }

    return CASE_LEVELS.map(level => {
      const filteredMoots = moots.filter(moot => moot.level === level.level);
      if (filteredMoots.length === 0) return null;

      return (
        <section key={level.id} className="mb-12">
          <h2 className="text-3xl font-bold text-court-gold mb-6">{level.level}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMoots.map(moot => (
              <Link href={`/courtroom/${moot.id}`} key={moot.id} className="block bg-court-surface border border-court-panel rounded-xl p-6 hover:border-court-gold transition-colors duration-300">
                <h3 className="text-xl font-bold text-court-glow mb-2">{moot.title}</h3>
                <p className="text-court-muted text-sm mb-4">{moot.description}</p>
                <div className="flex flex-wrap gap-2">
                  {moot.tags.map(tag => (
                    <span key={tag} className="text-xs bg-court-panel text-court-gold/80 px-2 py-1 rounded-full">{tag}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      );
    });
  };

  return (
    <main className="container mx-auto px-4 py-12">
      <h1 className="text-5xl font-extrabold text-center mb-12 text-court-glow">Select a Moot Court Case</h1>
      {renderContent()}
    </main>
  );
}