/**
 * Gemini Client - Refactored Gemini streaming integration
 * Handles both real and mock responses with error recovery
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { JudgePersonaId, STREAMING_ERROR_CODES, STREAMING_CONFIG } from './types';
import { getSystemPromptForJudge, getJudgeTypingSpeed } from './promptBuilder';

// Initialize Gemini client
const geminiApiKey = process.env.GEMINI_API_KEY || 'mock-key-for-development';
export const geminiClient = new GoogleGenerativeAI(geminiApiKey);

const isProduction = !!process.env.GEMINI_API_KEY;

/**
 * Mock responses for development
 */
const MOCK_RESPONSES: Record<JudgePersonaId, string[]> = {
  CHIEF_JUSTICE: [
    'Learned counsel, while I appreciate your argument on the classification doctrine, could you elaborate on how the fixed shop requirement satisfies the rational nexus test under Shayara Bano?',
    'The bench finds your point on substantive equality intriguing. However, does the respondent not have legitimate regulatory concerns regarding informal sector compliance with safety standards?',
    'Proceed with caution on the Article 14 violation claim. You must distinguish this from our holding in Anwar Ali Sarkar regarding administrative necessity.',
    'I am troubled by the breadth of your interpretation. How do you reconcile this with the principles of constitutional federalism established in the S.R. Bommai case?',
  ],
  JUSTICE_RAO: [
    "That argument contradicts your earlier submission on the right to livelihood precedent. How do you reconcile these positions?",
    'In Olga Tellis, we held that even reasonable restrictions must be narrowly tailored. How do you apply that strict scrutiny here?',
    'Your counsel seems to ignore the economic burden analysis from Indira Sawhney. Are you suggesting that case is distinguishable or overruled?',
    'The differential treatment here directly impacts market access. Can you address proportionality more directly under the balancing test in Puttaswamy?',
  ],
  JUSTICE_SEN: [
    'I am concerned about the practical impact on the poorest vendors. Has the state provided any alternative livelihood support mechanisms?',
    'Mobile selling is often the only livelihood option for marginal workers. Does the state have evidence that the fixed shop requirement is minimally restrictive?',
    'The proportionality analysis requires balancing individual rights against collective welfare. Here, the fixed shop requirement creates barriers to market entry. Is that burden truly necessary?',
    'You mention regulatory concerns, but what less restrictive means could achieve the same objective without excluding informal traders entirely?',
  ],
};

/**
 * Get random mock response
 */
function getRandomMockResponse(judgeId: JudgePersonaId): string {
  const responses = MOCK_RESPONSES[judgeId] || MOCK_RESPONSES.CHIEF_JUSTICE;
  return responses[Math.floor(Math.random() * responses.length)];
}

/**
 * Character-by-character streaming for realistic typing effect
 */
export async function* streamCharacterByCharacter(
  fullText: string,
  judgeId: JudgePersonaId
): AsyncGenerator<string> {
  const typingSpeed = getJudgeTypingSpeed(judgeId);
  const charDelay = 1000 / typingSpeed; // milliseconds per character

  for (const char of fullText) {
    // Calculate delay with punctuation awareness
    let delay = charDelay;
    if (['.', '!', '?'].includes(char)) {
      delay *= 3;
    } else if ([',', ';', ':'].includes(char)) {
      delay *= 2;
    } else if (char === ' ') {
      delay *= 1.2;
    }

    await new Promise((resolve) => setTimeout(resolve, delay));
    yield char;
  }
}

/**
 * Generate response from Gemini API with streaming
 */
export async function generateFromGemini(
  prompt: string,
  judgeId: JudgePersonaId,
  signal?: AbortSignal
): Promise<AsyncGenerator<string, void, undefined>> {
  if (!isProduction) {
    // Return mock response for development
    const mockText = getRandomMockResponse(judgeId);
    return streamCharacterByCharacter(mockText, judgeId);
  }

  try {
    const systemPrompt = getSystemPromptForJudge(judgeId);

    const model = geminiClient.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    });

    const response = await model.generateContentStream({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: STREAMING_CONFIG.MAX_RESPONSE_TOKENS,
        topP: 0.95,
        topK: 40,
      },
    });

    // Convert Gemini stream to character stream
    return (async function* () {
      try {
        for await (const chunk of response.stream) {
          if (signal?.aborted) {
            console.log('Gemini stream aborted by client');
            return;
          }

          const content = chunk.text();
          if (content) {
            for (const char of content) {
              yield char;
            }
          }
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes('aborted')) {
          console.log('Gemini stream aborted');
          return;
        }
        throw error;
      }
    })();
  } catch (error) {
    console.error('Gemini API error:', error);
    throw {
      code: STREAMING_ERROR_CODES.GEMINI_ERROR,
      message: error instanceof Error ? error.message : 'Unknown Gemini error',
      recoverable: true,
    };
  }
}

/**
 * Get response from Gemini (no streaming, full response)
 */
export async function getResponseFromGemini(
  prompt: string,
  judgeId: JudgePersonaId
): Promise<string> {
  if (!isProduction) {
    return getRandomMockResponse(judgeId);
  }

  try {
    const systemPrompt = getSystemPromptForJudge(judgeId);

    const model = geminiClient.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemPrompt,
    });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: STREAMING_CONFIG.MAX_RESPONSE_TOKENS,
      },
    });

    return result.response.text();
  } catch (error) {
    console.error('Gemini API error:', error);
    throw {
      code: STREAMING_ERROR_CODES.GEMINI_ERROR,
      message: error instanceof Error ? error.message : 'Unknown Gemini error',
      recoverable: true,
    };
  }
}

/**
 * Check if Gemini API is available
 */
export function isGeminiAvailable(): boolean {
  return isProduction;
}

/**
 * Get Gemini model info
 */
export function getGeminiModelInfo() {
  return {
    model: 'gemini-2.5-flash',
    available: isGeminiAvailable(),
    maxTokens: STREAMING_CONFIG.MAX_RESPONSE_TOKENS,
  };
}
