import type { Metadata } from 'next';
import { LayoutWrapper } from '@components/ui/LayoutWrapper';
import  { AnimatedBackground }  from '@components/ui/AnimatedBackground';
import { Providers } from './providers';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'AI Moot Court Simulator',
  description: 'A web-based mock courtroom experience for Indian law students.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <LayoutWrapper>
          <AnimatedBackground />
          <Providers>{children}</Providers>
        </LayoutWrapper>
      </body>
    </html>
  );
}
