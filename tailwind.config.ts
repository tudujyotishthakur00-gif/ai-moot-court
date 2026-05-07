import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}', './data/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        court: {
          bg: '#0c0b10',
          surface: '#14131a',
          panel: 'rgba(255,255,255,0.06)',
          gold: '#d8b96d',
          glow: '#f4e2b0',
          accent: '#9f7c35',
          muted: '#8a86a0',
        },
      },
      boxShadow: {
        court: '0 20px 60px rgba(0,0,0,0.45)',
        panel: '0 10px 30px rgba(0,0,0,0.25)',
      },
      backgroundImage: {
        'court-glass': 'radial-gradient(circle at top left, rgba(248, 228, 175, 0.14), transparent 35%), radial-gradient(circle at bottom right, rgba(160, 130, 80, 0.08), transparent 30%)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '1.5rem',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        float: 'float 8s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite',
      },
      transitionTimingFunction: {
        court: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
