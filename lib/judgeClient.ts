import { TranscriptEntry, MootArticle } from '@types';

export type JudgeSideType = 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN';

export interface StreamingJudgeResponse {
  type: 'start' | 'chunk' | 'complete' | 'error';
  judge?: string;
  content?: string;
  fullContent?: string;
  isMock?: boolean;
  error?: string;
}

const judgePersonaMap: Record<string, JudgeSideType> = {
  'Chief Justice Meera Joshi': 'CHIEF_JUSTICE',
  'Justice Meera Joshi': 'CHIEF_JUSTICE',
  'Chief Justice': 'CHIEF_JUSTICE',
  'Justice Arjun Sen': 'JUSTICE_SEN',
  'Justice Kavita Rao': 'JUSTICE_RAO',
  'Justice Rao': 'JUSTICE_RAO',
  'Justice Sen': 'JUSTICE_SEN',
};

const judgeIdToName: Record<JudgeSideType, string> = {
  CHIEF_JUSTICE: 'Chief Justice Meera Joshi',
  JUSTICE_SEN: 'Justice Arjun Sen',
  JUSTICE_RAO: 'Justice Kavita Rao',
};

const personas: JudgeSideType[] = ['CHIEF_JUSTICE', 'JUSTICE_SEN', 'JUSTICE_RAO'];

export function mapJudgeToPersona(judgeName: string): JudgeSideType {
  return judgePersonaMap[judgeName] || personas[Math.floor(Math.random() * personas.length)];
}

export function getJudgeNameFromId(judgeId: JudgeSideType): string {
  return judgeIdToName[judgeId] || 'Chief Justice Meera Joshi';
}

export function rotateJudge(currentJudgeId: JudgeSideType | null): JudgeSideType {
  if (!currentJudgeId || !personas.includes(currentJudgeId)) {
    return personas[Math.floor(Math.random() * personas.length)];
  }
  const currentIndex = personas.indexOf(currentJudgeId);
  return personas[(currentIndex + 1) % personas.length];
}

export async function callJudgeAPI(
  studentArgument: string,
  judgeId: JudgeSideType,
  mootTitle: string,
  mootArticles: MootArticle[],
  selectedSide: 'Petitioner' | 'Respondent',
  transcript: TranscriptEntry[]
): Promise<{ message: string; judge: string; judgeId: JudgeSideType }> {
  const judgeName = getJudgeNameFromId(judgeId);

  const response = await fetch('/api/judge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      studentArgument,
      judgeName,
      judgeId,
      mootTitle,
      mootArticles,
      selectedSide,
      transcript,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details || error.error || 'Failed to get judge response');
  }

  return response.json();
}

export async function callStreamingJudgeAPI(
  studentArgument: string,
  judgeId: JudgeSideType,
  mootTitle: string,
  mootArticles: MootArticle[],
  selectedSide: 'Petitioner' | 'Respondent',
  transcript: TranscriptEntry[],
  onChunk: (response: StreamingJudgeResponse) => void
): Promise<void> {
  const judgeName = getJudgeNameFromId(judgeId);

  const response = await fetch('/api/judge/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      studentArgument,
      judgeName,
      judgeSide: judgeId,
      mootTitle,
      mootArticles,
      selectedSide,
      transcript,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details || error.error || 'Failed to start streaming');
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('Failed to get response reader');
  }

  const decoder = new TextDecoder();
  let receivedComplete = false;
  let receivedError = false;
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        if (payload === '[DONE]') {
          continue;
        }

        try {
          const data = JSON.parse(payload);
          onChunk(data);
          if (data.type === 'complete') {
            receivedComplete = true;
          }
          if (data.type === 'error') {
            receivedError = true;
          }
        } catch (error) {
          console.warn('Skipping malformed streaming data:', line, error);
        }
      }
    }

    if (!receivedComplete && !receivedError) {
      onChunk({
        type: 'complete',
        judge: judgeName,
        content: '',
      });
    }
  } finally {
    reader.releaseLock();
  }
}
