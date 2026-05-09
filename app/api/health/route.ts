import { NextResponse } from 'next/server';

export const maxDuration = 5;

export function GET(): NextResponse {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'ai-moot-court-simulator',
      timestamp: new Date().toISOString(),
      ai: {
        openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      },
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
