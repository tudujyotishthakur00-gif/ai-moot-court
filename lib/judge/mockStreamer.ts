import type { JudgePersonaId } from './types';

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

/**
 * Streams a mock judge response with realistic typing simulation.
 * @param controller The ReadableStreamDefaultController to enqueue data to.
 * @param judgeSide The ID of the judge persona.
 * @param judgeName The display name of the judge.
 * @param litigationStage The current stage of the hearing.
 */
export async function streamMockResponse(
  controller: ReadableStreamDefaultController,
  judgeSide: JudgePersonaId,
  judgeName: string,
  litigationStage: string
): Promise<void> {
  let fullResponse = '';
  const mockResponse = getRandomMockResponse(judgeSide);
  const typingSpeed = getTypingSpeed(judgeSide);
  const charDelay = 1000 / typingSpeed; // milliseconds per character

  controller.enqueue(`data: ${JSON.stringify({ type: 'start', judge: judgeName, litigationStage })}\n\n`);

  for (let i = 0; i < mockResponse.length; i++) {
    const char = mockResponse[i];
    fullResponse += char;

    let delay = charDelay;
    if (['.', '!', '?'].includes(char)) delay *= 3;
    else if ([',', ';', ':'].includes(char)) delay *= 2;

    await new Promise(resolve => setTimeout(resolve, delay));

    controller.enqueue(`data: ${JSON.stringify({
      type: 'chunk',
      content: char,
      fullContent: fullResponse
    })}\n\n`);
  }

  controller.enqueue(`data: ${JSON.stringify({
    type: 'complete',
    content: fullResponse,
    judge: judgeName,
    isMock: true
  })}\n\n`);
}