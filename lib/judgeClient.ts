import { TranscriptEntry, MootArticle } from '@types';

export type JudgeSideType = 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN';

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
