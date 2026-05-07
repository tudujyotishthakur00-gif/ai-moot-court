'use client';

import { Moon, SunMedium } from 'lucide-react';
import { useThemeStore } from '@design-system/Theme';
import { Button } from './Button';

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <Button variant="ghost" size="sm" className="border border-white/10 text-white/80 hover:text-white" onClick={toggleTheme}>
      {theme === 'dark' ? <SunMedium className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      <span className="ml-2 text-sm">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
    </Button>
  );
}
