'use client';

import { FileText, GitBranch } from 'lucide-react';
import type { CourtFileState } from '@lib/court-file';

interface CourtFileVisualizerProps {
  courtFile: CourtFileState;
}

export function CourtFileVisualizer({ courtFile }: CourtFileVisualizerProps) {
  const predictedStages = courtFile.quantumState.proceduralPossibilityTree.children;

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.36em] text-court-gold/80">Court File</p>
          <h3 className="mt-2 text-xl font-semibold text-white">Procedural Record</h3>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/70">
          {courtFile.quantumState.currentStage}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {courtFile.pleadings.map((pleading) => (
          <article key={pleading.id} className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <div className="mb-3 flex items-center gap-2 text-court-gold">
              <FileText className="h-4 w-4" />
              <span className="text-sm font-semibold">{pleading.title}</span>
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">{pleading.filedBy}</p>
            <p className="mt-3 line-clamp-3 text-sm text-white/75">{pleading.content}</p>
          </article>
        ))}
      </div>

      {predictedStages.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/80">
            <GitBranch className="h-4 w-4 text-court-gold" />
            Predicted next stages
          </div>
          <div className="flex flex-wrap gap-2">
            {predictedStages.map((node) => (
              <span key={node.stage} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/70">
                {node.stage} ({Math.round(node.probability * 100)}%)
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
