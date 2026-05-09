'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Eye, Sparkles } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';

const features = [
  {
    title: 'Immersive Courtroom',
    description: 'Practice oral advocacy in a premium mock courtroom environment designed for modern legal learning.',
    icon: BookOpen,
    href: '/moots',
  },
  {
    title: 'Constitutional Workflow',
    description: 'Master Articles 14, 19 and 21 with cases grounded in Indian jurisprudence and structured argument flow.',
    icon: Eye,
    href: '/workflow',
  },
  {
    title: 'Realtime Feedback',
    description: 'Track your transcript, session pace, and performance metrics with polished mock scoring mechanics.',
    icon: Sparkles,
    href: '/analytics',
  },
];

export default function HomePage() {
  return (
    <main className="relative grid gap-16 py-10 text-white">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="grid gap-10 lg:grid-cols-[1.25fr_0.9fr] xl:items-center"
      >
        <div className="max-w-2xl">
          <p className="text-sm uppercase tracking-[0.4em] text-court-gold/80">Phase 1 | Moot Court Simulator</p>
          <h1 className="mt-6 text-5xl font-semibold leading-tight text-white sm:text-6xl">
            A courtroom experience built for constitutional advocacy.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-white/70">
            Navigate a premium legal simulator with mock cases, judge reactions, side selection, and courtroom analytics. Build your argument flow with immersive motion and elegant design.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/moots" className="inline-flex items-center justify-center rounded-full bg-court-gold px-5 py-3 text-sm font-semibold text-black transition duration-300 hover:bg-[#e6c86a] shadow-court">
              Start Moot
            </Link>
            <Link href="/moots" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-white/10">
              Learn More
            </Link>
          </div>
        </div>

        <div className="relative rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-court backdrop-blur-3xl">
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-court-gold/20 to-transparent" />
          <div className="relative space-y-5">
            <div className="rounded-[2rem] border border-white/10 bg-black/70 p-6">
              <p className="text-sm uppercase tracking-[0.3em] text-court-gold/80">Featured Moot</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">Article 14 | Equality & State Action</h2>
              <p className="mt-4 text-sm leading-7 text-white/70">
                Explore a constitutional challenge to municipal regulation with premium courtroom storytelling.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 text-white/80">
                <h3 className="text-base font-semibold text-white">3 Bench Judges</h3>
                <p className="mt-3 text-sm">Engage in a realistic appellate-style dialogue with a bench panel.</p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 text-white/80">
                <h3 className="text-base font-semibold text-white">Timed Oral Round</h3>
                <p className="mt-3 text-sm">Practice pacing with a session timer and transcript stream.</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.8, ease: 'easeOut' }}
        className="grid gap-8"
      >
        <div className="flex flex-col gap-4 sm:items-center sm:justify-between sm:flex-row">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-court-gold/80">What You Can Expect</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">A premium legal-tech simulator for constitutional practice.</h2>
          </div>
          <Link href="/moots" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-white/10">
            Enter the Courtroom
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <Link
    key={feature.title}
    href={feature.href}
    className="block group"
  >
    <Card
      className="
        cursor-pointer
        transition-all
        duration-300
        hover:scale-[1.02]
        hover:border-court-gold/50
        hover:shadow-[0_0_30px_-5px_rgba(212,175,55,0.15)]
      "
    >
      <div className="space-y-5">
  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-court-gold transition-colors duration-300 group-hover:bg-court-gold/10">
    <feature.icon className="h-7 w-7" />
  </div>

  <div className="space-y-3">
    <h3 className="text-2xl font-semibold text-white">
      {feature.title}
    </h3>

    <p className="text-base leading-8 text-white/70">
      {feature.description}
    </p>
  </div>

  <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-court-gold">
    Explore <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
  </div>
</div>
    </Card>
  </Link>
))}
        </div>
      </motion.section>
    </main>
  );
}
