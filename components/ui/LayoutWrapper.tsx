import type { ReactNode } from 'react';

interface LayoutWrapperProps {
  children: ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-court-bg text-white">
      <div className="relative mx-auto flex min-h-screen max-w-[1600px] flex-col px-4 py-8 md:px-8 lg:px-12">
        {children}
      </div>
    </div>
  );
}
