import { NextRequest, NextResponse } from 'next/server';
import { analyzeTranscriptMemory } from '@lib/ai/memory/analyzer';
import { TranscriptEntry } from '@types';

export const maxDuration = 30;

interface AnalyzeMemoryRequest {
  currentSummary: string;
  recentTranscript: TranscriptEntry[];
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: AnalyzeMemoryRequest = await request.json();

    const { currentSummary, recentTranscript, mootTitle, selectedSide } = body;

    if (!mootTitle || !selectedSide || !Array.isArray(recentTranscript)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Only analyze if API key is present
    if (!process.env.GEMINI_API_KEY) {
      console.warn('⚠️ Skipping memory analysis: GEMINI_API_KEY not set.');
      return NextResponse.json(
        {
          newSummary: currentSummary,
          detectedConcessions: [],
          detectedContradictions: [],
        },
        { status: 200 }
      );
    }

    const result = await analyzeTranscriptMemory(
      currentSummary,
      recentTranscript,
      mootTitle,
      selectedSide
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Memory Analysis API error:', error);
    
    // Fail gracefully by returning the current state
    return NextResponse.json(
      {
        newSummary: '',
        detectedConcessions: [],
        detectedContradictions: [],
      },
      { status: 500 }
    );
  }
}
