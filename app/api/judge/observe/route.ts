import { NextRequest, NextResponse } from 'next/server';
import { JudicialPersonalityManager } from '@lib/judicial-personality';
import { CourtroomInteractionState, JudicialPersonalityType } from '@lib/judicial-personality/types';

export const maxDuration = 10;

interface ObserveRequestBody {
  personalityType: JudicialPersonalityType;
  interactionState: CourtroomInteractionState;
}

function isPersonalityType(value: unknown): value is JudicialPersonalityType {
  return typeof value === 'string' && Object.values(JudicialPersonalityType).includes(value as JudicialPersonalityType);
}

function hasInteractionState(value: unknown): value is CourtroomInteractionState {
  if (!value || typeof value !== 'object') return false;

  const state = value as Partial<CourtroomInteractionState>;
  return (
    typeof state.litigationStage === 'string' &&
    typeof state.argumentQuality === 'number' &&
    typeof state.timeElapsedSeconds === 'number' &&
    typeof state.proceduralEntropy === 'number'
  );
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: ObserveRequestBody = await request.json();
    const { personalityType, interactionState } = body;

    if (!isPersonalityType(personalityType) || !hasInteractionState(interactionState)) {
      return NextResponse.json(
        {
          error:
            'Invalid request payload. `personalityType` and `interactionState` with litigationStage, argumentQuality, timeElapsedSeconds, and proceduralEntropy are required.',
        },
        { status: 400 }
      );
    }

    const manager = new JudicialPersonalityManager(personalityType);
    const observation = manager.getObservation(interactionState);

    return NextResponse.json(observation, { status: 200 });
  } catch (error) {
    console.error('Judicial observation API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error during observation generation.';
    return NextResponse.json(
      { error: 'Failed to generate judicial observation', details: message },
      { status: 500 }
    );
  }
}
