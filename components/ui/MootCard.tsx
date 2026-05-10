import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { MootDefinition } from '@lib/moots/types';

interface MootCardProps {
  moot: MootDefinition;
}

export function MootCard({ moot }: MootCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl transition duration-500 hover:-translate-y-1 hover:border-[#d8b96d4d] hover:bg-white/10">
      <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-[#d8b96dcc]">
        <ShieldCheck className="h-4 w-4" /> {moot.difficulty}
      </span>

      <h3 className="mt-4 text-2xl font-semibold text-white">
        {moot.title}
      </h3>

      <p className="mt-3 text-sm leading-6 text-white/70">
        {moot.description}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {moot.articles.map((article) => (
          <span
            key={article}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80"
          >
            {article}
          </span>
        ))}
      </div>

      <Link
        href={`/moots/${moot.id}`}
        className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#d8b96d] transition group-hover:text-[#ffdb82]"
      >
        Enter Moot <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}