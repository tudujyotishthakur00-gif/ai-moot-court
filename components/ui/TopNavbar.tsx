import Link from 'next/link';
import { ShieldCheck, ArrowLeft, Home } from 'lucide-react';
import type { ReactNode } from 'react';

interface TopNavbarProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  backHref?: string;
}

export function TopNavbar({ title, subtitle, action, backHref }: TopNavbarProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-black/40 p-5 shadow-panel backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-white/90">
        {backHref ? (
          <Link href={backHref} className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 text-sm transition hover:bg-white/10">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-2 text-sm text-court-gold">
            <ShieldCheck className="h-4 w-4" /> Moot Simulator
          </div>
        )}
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-court-gold/80">Courtroom Flow</p>
          <h1 className="text-2xl font-semibold text-white">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-white/70">{subtitle}</p> : null}
        </div>
      </div>
      <div>{action}</div>
    </div>
  );
}
