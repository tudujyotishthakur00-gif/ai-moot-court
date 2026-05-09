'use client';

import { motion } from 'framer-motion';

export const Gauge = ({ label, value, color }: { label: string; value: number; color: string }) => {
  const percentage = Math.round(value * 100);
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-sm text-white/70">{label}</span>
        <span className="text-lg font-bold text-white">{percentage}%</span>
      </div>
      <div className="w-full bg-white/10 rounded-full h-2.5">
        <motion.div
          className={`h-2.5 rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
};