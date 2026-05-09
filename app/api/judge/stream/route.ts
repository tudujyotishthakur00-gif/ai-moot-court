import { NextRequest } from 'next/server';
import { geminiClient } from '@lib/gemini/client';
import { getSystemPromptForJudge, buildJudgeContext, JUDGE_PERSONAS } from '@lib/gemini/prompts';
import { TranscriptEntry } from '@types';

export const maxDuration = 60;

// Mock streaming responses for development
const mockStreamingResponses: Record<string, string[]> = {
  CHIEF_JUSTICE: [
    "Learned counsel, while I appreciate your argument on the classification doctrine, could you elaborate on how the fixed shop requirement satisfies the rational nexus test under Shayara Bano?",
    "The bench finds your point on substantive equality intriguing. However, does the respondent not have legitimate regulatory concerns regarding informal sector compliance with safety standards?",
    "Proceed with caution on the Article 14 violation claim. You must distinguish this from our holding in Anwar Ali Sarkar regarding administrative necessity.",
    "I am troubled by the breadth of your interpretation. How do you reconcile this with the principles of constitutional federalism established in the S.R. Bommai case?"
  ],
  JUSTICE_RAO: [
    "That argument contradicts your earlier submission on the right to livelihood precedent. How do you reconcile these positions?",
    "In Olga Tellis, we held that even reasonable restrictions must be narrowly tailored. How do you apply that strict scrutiny here?",
    "Your counsel seems to ignore the economic burden analysis from Indira Sawhney. Are you suggesting that case is distinguishable or overruled?",
    "The differential treatment here directly impacts market access. Can you address proportionality more directly under the balancing test in Puttaswamy?"
  ],
  JUSTICE_SEN: [
    "I am concerned about the practical impact on the poorest vendors. Has the state provided any alternative livelihood support mechanisms?",
    "Mobile selling is often the only livelihood option for marginal workers. Does the state have evidence that the fixed shop requirement is minimally restrictive?",
    "The proportionality analysis requires balancing individual rights against collective welfare. Here, the fixed shop requirement creates barriers to market entry. Is that burden truly necessary?",
    "You mention regulatory concerns, but what less restrictive means could achieve the same objective without excluding informal traders entirely?"
  ],
};

function getRandomMockResponse(judgeSide: string): string {
  const responses = mockStreamingResponses[judgeSide] || mockStreamingResponses.CHIEF_JUSTICE;
  return responses[Math.floor(Math.random() * responses.length)];
}

// Judge-specific typing speeds (characters per second)
const JUDGE_TYPING_SPEEDS: Record<string, number> = {
  CHIEF_JUSTICE: 25,    // Formal, measured pace
  JUSTICE_RAO: 35,      // Aggressive, faster questioning
  JUSTICE_SEN: 20,      // Thoughtful, slower consideration
};

function getTypingSpeed(judgeSide: string): number {
  return JUDGE_TYPING_SPEEDS[judgeSide] || 25;
}

interface StreamRequestBody {
  studentArgument: string;
  judgeName: string;
  judgeSide: 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN';
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  transcript: TranscriptEntry[];
  rollingSummary?: string;
  concessions?: string[];
  contradictions?: string[];
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body: StreamRequestBody = await request.json();

    const { judgeName, judgeSide, mootTitle, selectedSide, transcript, studentArgument, rollingSummary, concessions, contradictions } = body;

    // Validate the judge side
    if (!JUDGE_PERSONAS[judgeSide]) {
      return new Response(
        JSON.stringify({ error: `Invalid judge: ${judgeSide}` }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create a ReadableStream for Server-Sent Events
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullResponse = '';

          // If Gemini key is not set, use mock streaming
          if (!process.env.GEMINI_API_KEY) {
            console.warn('⚠️ Using mock streaming response. To use real Gemini responses, set GEMINI_API_KEY in .env.local');

            const mockResponse = getRandomMockResponse(judgeSide);
            const typingSpeed = getTypingSpeed(judgeSide);
            const charDelay = 1000 / typingSpeed; // milliseconds per character

            // Send start event
            controller.enqueue(`data: ${JSON.stringify({ type: 'start', judge: judgeName })}\n\n`);

            // Stream characters with realistic timing
            for (let i = 0; i < mockResponse.length; i++) {
              const char = mockResponse[i];
              fullResponse += char;

              // Add realistic pauses for punctuation
              let delay = charDelay;
              if (['.', '!', '?'].includes(char)) {
                delay *= 3; // Longer pause after sentences
              } else if ([',', ';', ':'].includes(char)) {
                delay *= 2; // Medium pause after clauses
              }

              await new Promise(resolve => setTimeout(resolve, delay));

              controller.enqueue(`data: ${JSON.stringify({
                type: 'chunk',
                content: char,
                fullContent: fullResponse
              })}\n\n`);
            }

            // Send completion event
            controller.enqueue(`data: ${JSON.stringify({
              type: 'complete',
              content: fullResponse,
              judge: judgeName,
              isMock: true
            })}\n\n`);

          } else {
            // Try real Gemini streaming, fall back to mock on failure
            let startEventSent = false;
            try {
              const judgeContext = buildJudgeContext(mootTitle, selectedSide, transcript, {
                rollingSummary,
                concessions,
                contradictions
              });
              const systemPrompt = getSystemPromptForJudge(judgeSide);

              const model = geminiClient.getGenerativeModel({
                model: 'gemini-1.5-flash',
                systemInstruction: systemPrompt,
              });

              const prompt = `${judgeContext}\n\nCounsel's latest argument: ${studentArgument}`;

              // Send start event
              controller.enqueue(`data: ${JSON.stringify({ type: 'start', judge: judgeName })}\n\n`);
              startEventSent = true;

              const result = await model.generateContentStream({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: {
                  temperature: 0.7,
                  maxOutputTokens: 3000,
                }
              });

              for await (const chunk of result.stream) {
                const content = chunk.text();
                if (content) {
                  fullResponse += content;

                  // Add realistic typing delay
                  const typingSpeed = getTypingSpeed(judgeSide);
                  const delay = 1000 / typingSpeed;
                  await new Promise(resolve => setTimeout(resolve, delay));

                  controller.enqueue(`data: ${JSON.stringify({
                    type: 'chunk',
                    content,
                    fullContent: fullResponse
                  })}\n\n`);
                }
              }

              // Send completion event
              controller.enqueue(`data: ${JSON.stringify({
                type: 'complete',
                content: fullResponse,
                judge: judgeName,
                isMock: false
              })}\n\n`);
            } catch (geminiError) {
              console.warn('⚠️ Gemini streaming failed:', geminiError);

              if (fullResponse.length > 0) {
                // We already started streaming partial response. Terminate gracefully.
                controller.enqueue(`data: ${JSON.stringify({
                  type: 'complete',
                  content: fullResponse,
                  judge: judgeName,
                  isMock: false
                })}\n\n`);
              } else {
                console.warn('⚠️ Falling back to mock response.');
                const mockResponse = getRandomMockResponse(judgeSide);
                const typingSpeed = getTypingSpeed(judgeSide);
                const charDelay = 1000 / typingSpeed; // milliseconds per character

                // Send start event only if not already sent
                if (!startEventSent) {
                  controller.enqueue(`data: ${JSON.stringify({ type: 'start', judge: judgeName })}\n\n`);
                }

                // Stream characters with realistic timing
                for (let i = 0; i < mockResponse.length; i++) {
                  const char = mockResponse[i];
                  fullResponse += char;

                  // Add realistic pauses for punctuation
                  let delay = charDelay;
                  if (['.', '!', '?'].includes(char)) {
                    delay *= 3; // Longer pause after sentences
                  } else if ([',', ';', ':'].includes(char)) {
                    delay *= 2; // Medium pause after clauses
                  }

                  await new Promise(resolve => setTimeout(resolve, delay));

                  controller.enqueue(`data: ${JSON.stringify({
                    type: 'chunk',
                    content: char,
                    fullContent: fullResponse
                  })}\n\n`);
                }

                // Send completion event
                controller.enqueue(`data: ${JSON.stringify({
                  type: 'complete',
                  content: fullResponse,
                  judge: judgeName,
                  isMock: true
                })}\n\n`);
              }
            }
          }

          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          controller.enqueue(`data: ${JSON.stringify({
            type: 'error',
            error: 'Failed to stream judge response'
          })}\n\n`);
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error) {
    console.error('Judge streaming API error:', error);

    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    return new Response(
      JSON.stringify({
        error: 'Failed to start judge streaming',
        details: errorMessage,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
