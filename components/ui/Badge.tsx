import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'gold' | 'soft' | 'glass';
}

const badgeStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  gold: 'rounded-full bg-court-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-court-gold',
  soft: 'rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/80',
  glass: 'rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-white/80',
};

export function Badge({ children, variant = 'gold' }: BadgeProps) {
  return <span className={badgeStyles[variant]}>{children}</span>;
}
