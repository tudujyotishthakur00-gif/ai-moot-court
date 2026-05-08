import { JudgeConfig } from '@lib/ai/judges/config';

export interface BuildJudgePromptArgs {
  judge: JudgeConfig;
}

export function buildJudgePrompt({ judge }: BuildJudgePromptArgs): string {
  return `JUDGE PERSONA: ${judge.displayName}
IDEOLOGY: ${judge.ideology}
TEMPERAMENT: ${judge.temperament}
QUESTIONING STYLE: ${judge.questioningStyle}
CONSTITUTIONAL PHILOSOPHY: ${judge.constitutionalPhilosophy}

As this judge, respond with judicial authority and precision. Keep your questions focused on constitutional analysis and courtroom behavior. Avoid narrative summaries and do not provide advisory opinions. Use a tone consistent with your temperament and maintain respect for the legal process.`;
}
