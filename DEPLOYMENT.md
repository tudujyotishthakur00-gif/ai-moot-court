# Production Deployment

Phase 2F prepares the AI Moot Court Simulator for Vercel deployment.

## Required Environment Variables

Set these in Vercel Project Settings -> Environment Variables:

```bash
GEMINI_API_KEY=
OPENAI_API_KEY=
```

At least one AI key should be configured for production judge responses. If neither key is present, the app intentionally falls back to mock judge responses so demos remain usable.

## Preflight Check

Run the full production check before deploying:

```bash
npm run deploy:check
```

This runs TypeScript verification and a production Next.js build.

## Vercel Settings

- Framework preset: `Next.js`
- Build command: `npm run build`
- Output directory: `.next`
- Install command: Vercel default

The repository includes `vercel.json` with the Vercel schema, framework, build command, output directory, and AI environment variable aliases.

## Runtime Hardening

- `next.config.mjs` disables `x-powered-by`.
- Global security headers are applied through `next.config.mjs`.
- The microphone permission policy allows same-origin voice input for Phase 2D.
- AI and simulation API routes define `maxDuration` for Vercel Functions.
- `/api/health` returns deployment health and whether AI providers are configured without exposing secret values.

## Smoke Test After Deploy

1. Open `/api/health` and confirm `status` is `ok`.
2. Open `/moots`, select a moot, and enter the courtroom.
3. Submit a typed argument and confirm the judge stream completes.
4. In a supported browser, use voice input and confirm dictated text appears in the argument box.
5. Confirm the score cards and transcript update after the judge response.

## Known Production Notes

- Browser speech recognition support varies. Chrome-based browsers provide the strongest support for Phase 2D voice input.
- Judge voice playback uses the browser Speech Synthesis API and depends on voices installed by the client browser or OS.
- Mock responses remain available as graceful fallbacks when AI providers are not configured.
