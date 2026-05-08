import { generateFromGemini } from '@lib/judge/gemini';
import { JudgePersonaId } from '@lib/judge/types';

export async function streamJudgeResponse(
  prompt: string,
  judgeId: JudgePersonaId,
  signal?: AbortSignal
): Promise<AsyncGenerator<string, void, undefined>> {
  return generateFromGemini(prompt, judgeId, signal);
}
