import { NextRequest, NextResponse } from 'next/server';
import { JudicialPersonalityManager } from '@lib/judicial-personality';
import { CourtroomInteractionState, JudicialPersonalityType } from '@lib/judicial-personality/types';

interface ObserveRequestBody {
  personalityType: JudicialPersonalityType;
  interactionState: CourtroomInteractionState;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: ObserveRequestBody = await request.json();
    const { personalityType, interactionState } = body;

    if (!personalityType || !interactionState) {
      return NextResponse.json(
        { error: 'Invalid request payload. `personalityType` and `interactionState` are required.' },
        { status: 400 }
      );
    }

    // Initialize the manager for the requested personality
    const manager = new JudicialPersonalityManager(personalityType);

    // Run the simulation on the server (cloud environment)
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