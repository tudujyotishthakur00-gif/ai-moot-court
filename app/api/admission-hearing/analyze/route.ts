import { NextRequest, NextResponse } from 'next/server';
import { analyzeAdmissionHearing, AdmissionHearingInput } from '@lib/admission-hearing';

export const maxDuration = 10;

const REQUIRED_NUMERIC_FIELDS: Array<keyof AdmissionHearingInput> = [
  'maintainability',
  'urgency',
  'primaFacieCase',
  'interimRelief',
  'proceduralDefects',
];

function isValidAdmissionInput(value: unknown): value is AdmissionHearingInput {
  if (!value || typeof value !== 'object') return false;

  const input = value as Partial<AdmissionHearingInput>;
  return REQUIRED_NUMERIC_FIELDS.every((field) => typeof input[field] === 'number');
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as AdmissionHearingInput;

    if (!isValidAdmissionInput(body)) {
      return NextResponse.json(
        {
          error:
            'Invalid request payload. maintainability, urgency, primaFacieCase, interimRelief, and proceduralDefects are required numeric scores from 0 to 1.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json(analyzeAdmissionHearing(body), { status: 200 });
  } catch (error) {
    console.error('Admission hearing analysis API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
