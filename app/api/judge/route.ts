import { NextRequest, NextResponse } from 'next/server';
import { TranscriptEntry, MootArticle } from '@types';
import { selectJudgeResponses, getContextualResponse, JUDGE_PERSONAS } from '@lib/mockJudgeResponses';

interface JudgeRequestBody {
  studentArgument: string;
  judgeName: string;
  judgeId: 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN';
  mootTitle: string;
  mootArticles: MootArticle[];
  selectedSide: 'Petitioner' | 'Respondent';
  transcript: TranscriptEntry[];
}

function getMockResponse(
  judgeId: 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN',
  mootArticles: MootArticle[],
  selectedSide: 'Petitioner' | 'Respondent',
  transcript: TranscriptEntry[],
  studentArgument: string
): string {
  // Select appropriate article (use first one)
  const article = mootArticles[0] as MootArticle;
  
  // Get responses for this judge
  const responses = selectJudgeResponses('', article, judgeId);
  
  // Get contextual response
  const response = getContextualResponse(responses, selectedSide, transcript, studentArgument);
  
  return response || 'The bench is considering your argument. Please continue.';
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body: JudgeRequestBody = await request.json();

    const { judgeName, judgeId, mootArticles, selectedSide, transcript, studentArgument } = body;

    // If OpenAI API key is not set, check for Gemini, else provide mock responses in development
    if (!process.env.OPENAI_API_KEY && !process.env.GEMINI_API_KEY) {
      const mockResponse = getMockResponse(judgeId, mootArticles, selectedSide, transcript, studentArgument);

      // Log helpful message
      console.log(
        `⚠️  Using mock judge response from ${judgeName}. To use real AI responses, set OPENAI_API_KEY or GEMINI_API_KEY in .env.local`
      );

      return NextResponse.json(
        {
          message: mockResponse,
          judge: judgeName,
          judgeId: judgeId,
          isMock: true,
        },
        { status: 200 }
      );
    }

    // Prefer OpenAI if available, else use Gemini
    const useOpenAI = !!process.env.OPENAI_API_KEY;
console.log("KEY EXISTS:", !!process.env.OPENAI_API_KEY);
console.log("API KEY START:", process.env.OPENAI_API_KEY?.slice(0, 10));

    try {
      let judgeResponse = '';

      if (useOpenAI) {
        const { openaiClient } = await import('@lib/openai/client');
        const { getSystemPromptForJudge, buildJudgeContext } = await import('@lib/openai/prompts');

        // Build the context for the judge
        const judgeContext = buildJudgeContext(body.mootTitle, body.selectedSide, body.transcript);

        // Get the system prompt for the chosen judge
        const systemPrompt = getSystemPromptForJudge(judgeId);

        // Call OpenAI API

        console.log("USING MODEL: gpt-4o-mini");
        
        const completion = await openaiClient.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `${judgeContext}\n\nCounsel's latest argument: ${studentArgument}` }
          ],
          max_tokens: 150,
          temperature: 0.7,
        });

        judgeResponse = completion.choices[0]?.message?.content?.trim() || 'The bench is considering your argument. Please continue.';
      } else {
        const { geminiClient } = await import('@lib/gemini/client');
        const { getSystemPromptForJudge, buildJudgeContext } = await import('@lib/gemini/prompts');

        // Build the context for the judge
        const judgeContext = buildJudgeContext(body.mootTitle, body.selectedSide, body.transcript);

        // Get the system prompt for the chosen judge
        const systemPrompt = getSystemPromptForJudge(judgeId);

        // Call Gemini API
        const model = geminiClient.getGenerativeModel({ 
          model: 'gemini-1.5-flash',
          systemInstruction: systemPrompt
        });

        const prompt = `${judgeContext}\n\nCounsel's latest argument: ${studentArgument}`;

        const result = await model.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 150,
          }
        });

        judgeResponse = result.response.text().trim() || 'The bench is considering your argument. Please continue.';
      }

      return NextResponse.json(
        {
          message: judgeResponse,
          judge: judgeName,
          judgeId: judgeId,
          isMock: false,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error('API error:', error);

      const fallbackResponse = getMockResponse(judgeId, mootArticles, selectedSide, transcript, studentArgument);

      return NextResponse.json(
        {
          message: fallbackResponse,
          judge: judgeName,
          judgeId: judgeId,
          isMock: true,
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Judge API error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    return NextResponse.json(
      {
        error: 'Failed to get judge response',
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}
