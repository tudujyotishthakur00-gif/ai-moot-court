import { NextResponse } from 'next/server';
import { MOOTS } from '@/data/moots';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const caseId = params.id;
    await new Promise(resolve => setTimeout(resolve, 300)); // Simulate latency

    const mootCase = MOOTS.find(m => m.id === caseId);

    if (!mootCase) {
      return NextResponse.json({ error: `Moot case with ID '${caseId}' not found.` }, { status: 404 });
    }

    return NextResponse.json(mootCase);
  } catch (error) {
    console.error(`Error fetching moot ${params.id}:`, error);
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}