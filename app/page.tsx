import Link from 'next/link';
import { Scale, Sparkles, Activity, Shield } from 'lucide-react';

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#0a0a0a] text-white selection:bg-[#d8b96d]/30 overflow-hidden">
      {/* Subtle Background Elements */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(216,185,109,0.05)_0%,transparent_60%)] pointer-events-none" />

      {/* Hero Section */}
      <section className="relative z-10 flex min-h-[85vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d8b96d]/30 bg-[#d8b96d]/10 px-4 py-2 text-sm text-[#d8b96d] shadow-2xl backdrop-blur-md">
          <Sparkles className="h-4 w-4" />
          <span>Phase 2 Engine & Quantum Architecture Active</span>
        </div>
        
        <h1 className="mb-6 max-w-5xl text-5xl font-extrabold tracking-tight sm:text-7xl">
          Constitutional AI <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d8b96d] to-[#e6c86a]">
            Courtroom Simulator
          </span>
        </h1>
        
        <p className="mb-10 max-w-2xl text-lg text-white/70 sm:text-xl">
          Immersive legal-tech environment. Leverage Gemini-powered judicial personas, multi-dimensional issue framing, and real-time advocacy analytics.
        </p>
        
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/moots" className="inline-flex h-12 items-center justify-center rounded-full bg-[#d8b96d] px-8 text-sm font-semibold text-black transition-transform hover:scale-105 hover:bg-[#e6c86a] shadow-[0_0_40px_-10px_rgba(216,185,109,0.5)]">
            Enter Courtroom
          </Link>
          <Link href="/settings" className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 bg-white/5 px-8 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/10">
            System Diagnostics
          </Link>
        </div>
      </section>

      {/* Feature Cards Grid (Reconnected Architecture Preview) */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/10">
            <Scale className="mb-4 h-8 w-8 text-[#d8b96d]" />
            <h3 className="mb-2 text-xl font-semibold">Gemini Judge Engine</h3>
            <p className="text-sm text-white/70">
              Dynamic streaming dialogue with procedurally generated bench personas testing precedent and logical consistency.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/10">
            <Activity className="mb-4 h-8 w-8 text-[#d8b96d]" />
            <h3 className="mb-2 text-xl font-semibold">Quantum Issue Framing</h3>
            <p className="text-sm text-white/70">
              Parallel 6-dimensional litigation dispute analysis generating real-time burden allocations.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/10">
            <Shield className="mb-4 h-8 w-8 text-[#d8b96d]" />
            <h3 className="mb-2 text-xl font-semibold">Advocacy Scoring</h3>
            <p className="text-sm text-white/70">
              Zustand-powered state matrices analyzing constitutional boundaries and fundamental rights balance.
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}