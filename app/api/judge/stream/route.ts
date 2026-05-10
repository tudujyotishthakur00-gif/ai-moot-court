import { NextRequest } from 'next/server';
import { geminiClient } from '@lib/gemini/client';
import { getSystemPromptForJudge, buildJudgeContext, sanitizeTranscript, JUDGE_PERSONAS } from '@/workspaces/ai-moot-court/lib/judge/promptBuilder';
import { streamMockResponse } from '@/workspaces/ai-moot-court/lib/judge/mockStreamer';
import { runMultiJudgeCognition } from '@/workspaces/ai-moot-court/lib/judge/multiJudgeCognition';
import { stateCache } from '@lib/cache/stateCache';
import { LitigationStateMachine, LitigationStage } from '@lib/litigation';
import { TranscriptEntryWithMetadata, JudgePersonaId } from '@/workspaces/ai-moot-court/lib/judge/types';

export const maxDuration = 60;

interface StreamRequestBody {
  studentArgument: string;
  judgeName: string;
  judgeSide: JudgePersonaId;
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  transcript: TranscriptEntryWithMetadata[];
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

          // --- State Machine Persistence (via Server-Side Cache) ---
          // Instead of recalculating the state on each call, we retrieve it from a persistent cache.
          const caseId = mootTitle.replace(/\s+/g, '-').toLowerCase();
          let stateMachine = stateCache.getStateMachine(caseId);

          if (!stateMachine) {
            console.log(`[State] Creating new state machine for case: ${caseId}`);
            stateMachine = new LitigationStateMachine(caseId, LitigationStage.ISSUES);
          }

          // Advance the stage based on transcript length progression. This ensures the state
          // machine evolves as the hearing proceeds.
          const exchangesPerStage = 7;
          if (transcript.length > 0 && transcript.length % exchangesPerStage === 0) {
            console.log(`[State] Advancing stage for case: ${caseId} at transcript length ${transcript.length}`);
            stateMachine.moveToNextStage();
          }
          stateCache.setStateMachine(caseId, stateMachine); // Save the (potentially updated) state back to the cache.
          const stageAsString = stateMachine.getCurrentStage().toString();

          // If Gemini key is not set, use mock streaming
          if (!process.env.GEMINI_API_KEY) {
            console.warn('⚠️ Using mock streaming response. To use real Gemini responses, set GEMINI_API_KEY in .env.local');
            await streamMockResponse(controller, judgeSide, judgeName, stageAsString);
          } else {
            // Try real Gemini streaming, fall back to mock on failure
            try {
              // 1. Run the multi-judge cognitive analysis to get a speaking plan
              const cognitiveResult = await runMultiJudgeCognition(
                studentArgument,
                transcript,
                mootTitle,
                stateMachine // Pass the cached/updated state machine
              );

              if (cognitiveResult.speakingPlan.length === 0) {
                // No judge chose to speak, maybe send a silent "..." response or a generic "The bench considers."
                // For now, we'll just close the stream.
                console.log('[Bench] No judge chose to speak.');
                controller.close();
                return;
              }

              let combinedFullResponse = '';

              // 2. Iterate through the speaking plan and stream each judge's turn
              for (const turn of cognitiveResult.speakingPlan) {
                const currentJudgeId = turn.judgeId;
                const currentJudgePersona = JUDGE_PERSONAS[currentJudgeId];
                if (!currentJudgePersona) continue;

                const systemPrompt = getSystemPromptForJudge(currentJudgeId);
                const model = geminiClient.getGenerativeModel({ model: 'gemini-1.5-flash', systemInstruction: systemPrompt });

                const context = buildJudgeContext(mootTitle, selectedSide, transcript, { rollingSummary, concessions, contradictions });
                const latestArgument = sanitizeTranscript(studentArgument);
                const prompt = `${context}\n${turn.enhancedPrompt}\n\nLATEST ARGUMENT FROM COUNSEL:\n${latestArgument}\n\nRESPOND NOW:`;

                // Send a 'start' event for each new speaker. The frontend should handle this.
                controller.enqueue(`data: ${JSON.stringify({ type: 'start', judge: currentJudgePersona.name, judgeId: currentJudgeId, litigationStage: stageAsString })}\n\n`);

                const result = await model.generateContentStream({
                  contents: [{ role: 'user', parts: [{ text: prompt }] }],
                  generationConfig: { temperature: 0.7, maxOutputTokens: 3000 }
                });

                let turnResponse = '';
                for await (const chunk of result.stream) {
                  const content = chunk.text();
                  if (content) {
                    turnResponse += content;
                    // Add realistic typing delay
                    const delay = 1000 / (currentJudgePersona.typingSpeed || 25);
                    await new Promise(resolve => setTimeout(resolve, delay));

                    controller.enqueue(`data: ${JSON.stringify({ type: 'chunk', content, fullContent: combinedFullResponse + turnResponse })}\n\n`);
                  }
                }
                combinedFullResponse += (turnResponse.trim() + ' ');
              }

              // 3. Send a single 'complete' event at the very end of all turns
              controller.enqueue(`data: ${JSON.stringify({
                type: 'complete',
                content: combinedFullResponse.trim(),
                judge: judgeName, // The original judge who was "addressed"
                isMock: false
              })}\n\n`);
            } catch (geminiError) {
              console.warn('⚠️ Gemini streaming failed:', geminiError);

              if (combinedFullResponse.length > 0) {
                // We already started streaming partial response. Terminate gracefully.
                controller.enqueue(`data: ${JSON.stringify({
                  type: 'complete',
                  content: combinedFullResponse,
                  judge: judgeName,
                  isMock: false
                })}\n\n`);
              } else {
                console.warn('⚠️ Falling back to mock response.');
                await streamMockResponse(controller, judgeSide, judgeName, stageAsString); // Mock doesn't support multi-judge yet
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
