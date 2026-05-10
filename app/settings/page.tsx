// ... (imports and other component logic)

export default function MootsPage() {
  return (
    <main className="relative min-h-screen bg-[#0a0a0a] text-white selection:bg-[#d8b96d]/30 overflow-hidden">
      {/* ... other sections like a title or description */}

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <h2 className="mb-10 text-4xl font-extrabold text-center">Select Your Moot Challenge</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {/* Moot Card 1: Beginner */}
          <Link href="/courtroom/moot-id-1" className="block rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/10 group">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold text-[#d8b96d] group-hover:text-[#e6c86a]">Case: Constitutional Basics</h3>
              <span className="text-sm uppercase tracking-wider text-white/70">Beginner</span> {/* <-- CHANGE THIS LINE */}
            </div>
            <p className="text-white/70 mb-6">
              Focus on fundamental rights and basic procedural aspects. Ideal for new advocates.
            </p>
            <button className="inline-flex items-center justify-center rounded-full bg-[#d8b96d] px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-105 hover:bg-[#e6c86a]">
              Start Moot
            </button>
          </Link>

          {/* Moot Card 2: Intermediate */}
          <Link href="/courtroom/moot-id-2" className="block rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/10 group">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold text-[#d8b96d] group-hover:text-[#e6c86a]">Case: Complex Federalism</h3>
              <span className="text-sm uppercase tracking-wider text-white/70">Intermediate</span> {/* <-- CHANGE THIS LINE */}
            </div>
            <p className="text-white/70 mb-6">
              Navigate intricate federal-state relations and judicial review.
            </p>
            <button className="inline-flex items-center justify-center rounded-full bg-[#d8b96d] px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-105 hover:bg-[#e6c86a]">
              Start Moot
            </button>
          </Link>

          {/* Moot Card 3: Advanced */}
          <Link href="/courtroom/moot-id-3" className="block rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/10 group">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold text-[#d8b96d] group-hover:text-[#e6c86a]">Case: Landmark Precedent</h3>
              <span className="text-sm uppercase tracking-wider text-white/70">Advanced</span> {/* <-- CHANGE THIS LINE */}
            </div>
            <p className="text-white/70 mb-6">
              Challenge established legal principles and argue for judicial innovation.
            </p>
            <button className="inline-flex items-center justify-center rounded-full bg-[#d8b96d] px-6 py-3 text-sm font-semibold text-black transition-transform hover:scale-105 hover:bg-[#e6c86a]">
              Start Moot
            </button>
          </Link>
        </div>
      </section>
    </main>
  );
}
