export function AnimatedBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-60">
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-gradient-to-br from-court-gold/20 to-transparent blur-3xl" />
      <div className="absolute top-20 right-0 h-56 w-56 rounded-full bg-gradient-to-tr from-white/10 to-transparent blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-gradient-to-br from-[#7f6b3d]/20 to-transparent blur-3xl" />
      <div className="absolute inset-0 bg-[url('/courtroom-pattern.svg')] opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_35%)]" />
    </div>
  );
}
