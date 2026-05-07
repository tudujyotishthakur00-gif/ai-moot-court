import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div className={`rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl ${className}`}>
      {children}
    </div>
  );
}
