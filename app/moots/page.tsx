'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { getAllMoots } from '@lib/moots/getMootDetails';
import { MootCard } from '@components/ui/MootCard';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { ThemeToggle } from '@components/ui/ThemeToggle';

export default function MootsPage() {
  const moots = getAllMoots();

  return (
    <main className="grid gap-10 py-8 text-white">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="grid gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-panel backdrop-blur-xl"
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.4em] text-court-gold/80">Moot Library</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Choose your constitutional challenge.</h1>
            <p className="mt-4 text-base leading-7 text-white/70">
              Each moot problem includes case context, issues, and a curated bench designed to teach argument strategy in Indian law.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <Link href="/" className="self-start">
          <Button variant="secondary">Back to Landing</Button>
        </Link>
      </motion.section>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {moots.map((moot) => (
          <motion.div
            key={moot.id}
            whileHover={{ y: -6 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <MootCard moot={moot} />
          </motion.div>
        ))}
      </div>
    </main>
  );
}
