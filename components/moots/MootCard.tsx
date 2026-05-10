import { Scale } from 'lucide-react';
import Link from 'next/link';

interface MootCardProps {
  id: string;
  title: string;
  description: string;
  articles: string[];
  difficulty: string;
}

export function MootCard({ id, title, description, articles, difficulty }: MootCardProps) {
  return (
    <Link href={`/courtroom/${id}`} className="block group">
      <div className="h-full p-8 overflow-hidden transition-all duration-300 ease-court rounded-xl border border-white/10 bg-[rgba(255,255,255,0.03)] backdrop-blur-lg shadow-2xl hover:-translate-y-2 hover:border-[#d8b96d]/30 hover:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col h-full">
          <div className="flex-grow">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#d8b96d]/10">
                <Scale className="w-5 h-5 text-[#d8b96d]" />
              </div>
              <span className="px-3 py-1 text-xs font-medium tracking-wider uppercase rounded-full bg-white/5 text-[#8a86a0]">
                {difficulty}
              </span>
            </div>
            <h2 className="mb-3 text-xl font-bold text-white transition-colors group-hover:text-[#f4e2b0]">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-[#8a86a0]">{description}</p>
          </div>
          <div className="mt-6">
            <h3 className="mb-2 text-xs font-semibold tracking-widest uppercase text-[#8a86a0]">
              Relevant Articles
            </h3>
            <div className="flex flex-wrap gap-2">
              {articles.map((article) => (
                <span key={article} className="px-3 py-1 text-xs font-medium rounded-full bg-[#d8b96d]/10 text-[#d8b96d]">
                  {article}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}