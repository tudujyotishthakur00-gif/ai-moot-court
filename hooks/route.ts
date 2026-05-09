import { NextRequest, NextResponse } from 'next/server';
import { geminiClient } from '@lib/judge';
import { CLERK_SYSTEM_PROMPT, buildClerkPrompt } from '@lib/clerk/prompts';

interface ClerkRequestBody {
  argument: string;
}

interface ClerkAnalysis {
  decision: 'accepted' | 'rejected';
  feedback: string[];
}

// Mock analysis for development if API key is not set
const MOCK_ANALYSIS_REJECTED: ClerkAnalysis = {
  decision: 'rejected',
  feedback: [
    'Mock Feedback: The submission lacks a formal address to the court.',
    'Mock Feedback: The argument is underdeveloped and does not present a clear legal basis for the claim.',
  ],
};

const MOCK_ANALYSIS_ACCEPTED: ClerkAnalysis = {
  decision: 'accepted',
  feedback: ['Mock Feedback: Submission is well-structured and ready for presentation.'],
};

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: ClerkRequestBody = await request.json();
    const { argument } = body;

    if (!argument || typeof argument !== 'string' || argument.trim().length < 10) {
      return NextResponse.json(
        {
          decision: 'rejected',
          feedback: ['Submission is too short or empty.'],
        },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      console.log('⚠️ Using mock clerk analysis. To use real Gemini analysis, set GEMINI_API_KEY in .env.local');
      // Simple mock logic: accept if it contains a formal address
      if (argument.toLowerCase().includes('please the court') || argument.toLowerCase().includes('my lords')) {
        return NextResponse.json(MOCK_ANALYSIS_ACCEPTED);
      }
      return NextResponse.json(MOCK_ANALYSIS_REJECTED);
    }

    const model = geminiClient.getGenerativeModel({
      model: 'gemini-1.5-flash', // Using flash for speed and cost-efficiency on this classification task
      systemInstruction: CLERK_SYSTEM_PROMPT,
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const prompt = buildClerkPrompt(argument);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const analysis: ClerkAnalysis = JSON.parse(responseText);

    return NextResponse.json(analysis, { status: 200 });
  } catch (error) {
    console.error('Clerk analysis API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { decision: 'rejected', feedback: [`An error occurred during analysis: ${message}`] },
      { status: 500 }
    );
  }
}