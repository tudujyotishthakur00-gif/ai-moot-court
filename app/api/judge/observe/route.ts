import { NextResponse } from 'next/server';
import { ArgumentEvaluator } from '@lib/argument-evaluation/engine';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { argumentText } = body as { argumentText: string };

    if (!argumentText) {
      return NextResponse.json({ error: 'Missing argumentText' }, { status: 400 });
    }

    const evaluator = new ArgumentEvaluator();
    const metrics = evaluator.evaluate(argumentText);

    return NextResponse.json(metrics);
  } catch (error) {
    console.error('Error in argument evaluation API:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ error: 'Failed to evaluate argument', details: errorMessage }, { status: 500 });
  }
}