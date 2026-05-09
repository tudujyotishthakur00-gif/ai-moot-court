import { NextRequest, NextResponse } from 'next/server';
import { executeQuantumEvaluation } from '@lib/quantum/quantumExecutor';

export const maxDuration = 10;

interface QuantumRequestBody {
  argument: string;
  transcriptLength: number;
  judgeId?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as QuantumRequestBody;

    if (!body.argument || typeof body.transcriptLength !== 'number') {
      return NextResponse.json(
        { error: 'Invalid request payload. argument and transcriptLength are required.' },
        { status: 400 }
      );
    }

    const evaluation = await executeQuantumEvaluation({
      argument: body.argument,
      transcriptLength: body.transcriptLength,
      judgeId: body.judgeId,
    });

    return NextResponse.json(evaluation, { status: 200 });
  } catch (error) {
    console.error('Quantum evaluation API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
