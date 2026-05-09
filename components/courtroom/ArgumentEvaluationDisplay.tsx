'use client';

import { motion } from 'framer-motion';
import { BarChart } from 'lucide-react';
import { Gauge } from '@components/ui/Gauge';
import type { ArgumentEvaluationMetrics } from '../../lib/argument-evaluation/types';

export const ArgumentEvaluationDisplay = ({ metrics }: { metrics: ArgumentEvaluationMetrics | null }) => {
  if (!metrics) {
    return null;
  }

  return (
    <motion.div
      key="argument-evaluation" // Add a key to force re-render on new metrics
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
      className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl"
    >
      <div className="flex items-center gap-3 text-court-gold mb-4">
        <BarChart className="h-6 w-6" />
        <h3 className="text-xl font-semibold text-white">Argument Analysis</h3>
      </div>
      <div className="space-y-4">
        <Gauge label="Clarity" value={metrics.clarity} color="bg-sky-500" />
        <Gauge label="Structure" value={metrics.structuralCoherence} color="bg-indigo-500" />
        <Gauge label="Precedent Link" value={metrics.precedentEntanglement} color="bg-fuchsia-500" />
        <Gauge label="Constitutional Depth" value={metrics.constitutionalDepth} color="bg-amber-500" />
        <Gauge label="Neutral Tone" value={metrics.emotionalTone} color="bg-slate-500" />
        <Gauge label="Respectful Language" value={metrics.respectfulLanguage} color="bg-teal-500" />
        <Gauge label="Conciseness" value={metrics.conciseness} color="bg-rose-500" />
      </div>
    </motion.div>
  );
};