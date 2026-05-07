'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from '@design-system/Theme';
import { ToastContainer, useToastStore } from '@design-system/Toast';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  return (
    <ThemeProvider>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ThemeProvider>
  );
}
