# AI Moot Court Simulator — Phase 2 Complete

A web-based mock courtroom experience for Indian law students built with Next.js, TypeScript, TailwindCSS, Framer Motion, Zustand, and OpenAI integration.

## Project Features

- Modern courtroom-inspired dark UI
- Landing page with premium motion design
- Moot selection flow with constitutional law cases
- Side selection and immersive courtroom interface
- Mock courtroom transcript and score flow
- Responsive layout and reusable component system
- Zustand application state for selection, transcript, timer, and score
- Quantum-inspired computation architecture for faster scoring and evaluation
- Dedicated `/api/quantum/evaluate` route with a mock quantum executor for scoring

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open your browser at `http://localhost:3000`.

## Production Deployment

Run the deployment preflight before shipping:

```bash
npm run deploy:check
```

Set `GEMINI_API_KEY` and/or `OPENAI_API_KEY` in Vercel for real AI judge responses. See `DEPLOYMENT.md` for the full Vercel checklist, production smoke test, and runtime notes.

## Folder Structure

- `app/` - Next.js App Router pages and layout
- `components/` - shared reusable UI components
- `data/` - mock dataset for constitutional moots
- `lib/` - helper logic for mock courtroom flow
- `store/` - Zustand application state store
- `hooks/` - custom hooks
- `services/` - data access utilities
- `types/` - shared TypeScript interfaces
- `styles/` - visual tokens and global CSS
- `public/` - static assets (favicon, manifest, icons)
- `design-system/` - Phase 2 advanced components (Modal, Toast, Form, Loading, Theme)
- `app/settings/` - Phase 2 experimental controls and theming

## Assets Added

- `public/favicon.svg` - Courtroom-themed favicon
- `public/courtroom-icon.svg` - App icon for branding
- `public/manifest.json` - PWA manifest for installability
- `public/courtroom-pattern.svg` - Subtle background pattern

## Phase 2 Design System

Advanced components ready for future development:

- **Modal** - Animated modal dialogs with backdrop
- **Toast** - Notification system with multiple types
- **Form** - Enhanced input, textarea, and select components
- **Loading** - Spinner and overlay components
- **Theme** - Dark/light mode support with persistence

## Notes

The app can run with mock responses for demos, but production AI judge responses require `GEMINI_API_KEY` and/or `OPENAI_API_KEY`.

The design system provides a foundation for Phase 2 features like user accounts, real-time multiplayer, advanced scoring, and AI integration.
