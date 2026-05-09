'use client';

import { motion } from 'framer-motion';
import { BrainCircuit } from 'lucide-react';
import { Gauge } from '@components/ui/Gauge';
import type { JudicialBehavior } from '../../lib/judicial-personality/types';

export const JudicialFeedbackDashboard = ({ behavior }: { behavior: JudicialBehavior | null }) => {
  if (!behavior) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.4 }}
      className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl"
    >
      <div className="flex items-center gap-3 text-court-gold mb-4">
        <BrainCircuit className="h-6 w-6" />
        <h3 className="text-xl font-semibold text-white">Judicial Temperament</h3>
      </div>
      <div className="space-y-4">
        <Gauge label="Patience" value={behavior.patience} color="bg-green-500" />
        <Gauge label="Skepticism" value={behavior.skepticism} color="bg-red-500" />
        <Gauge label="Procedural Focus" value={behavior.proceduralFocus} color="bg-blue-500" />
        <Gauge label="Constitutional Focus" value={behavior.constitutionalFocus} color="bg-yellow-500" />
      </div>
    </motion.div>
  );
};