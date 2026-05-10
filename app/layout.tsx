import '../styles/globals.css';
import { Inter } from 'next/font/google';
import { LayoutWrapper } from '@components/ui/LayoutWrapper';
import { AnimatedBackground } from '@components/ui/AnimatedBackground';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} font-sans bg-court-bg text-court-muted`}
      >
        <AnimatedBackground />
        <LayoutWrapper>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}