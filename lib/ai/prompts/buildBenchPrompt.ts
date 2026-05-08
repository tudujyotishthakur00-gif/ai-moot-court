import { buildJudgePrompt } from '@lib/ai/prompts/buildJudgePrompt';
import { buildIssuePrompt } from '@lib/ai/prompts/buildIssuePrompt';
import { buildConstitutionalAnalysis } from '@lib/ai/reasoning/buildConstitutionalAnalysis';
import { JudgeConfig } from '@lib/ai/judges/config';
import { JudgeSideType, TranscriptEntry } from '@lib/ai/types';

export interface BuildBenchPromptArgs {
  judge: JudgeConfig;
  mootTitle: string;
  selectedSide: JudgeSideType;
  studentArgument: string;
  transcript: TranscriptEntry[];
}

export function buildBenchPrompt({
  judge,
  mootTitle,
  selectedSide,
  studentArgument,
  transcript,
}: BuildBenchPromptArgs): string {
  const judgePrompt = buildJudgePrompt({ judge });
  const issuePrompt = buildIssuePrompt({
    mootTitle,
    selectedSide,
    studentArgument,
    transcript,
  });
  const constitutionalAnalysis = buildConstitutionalAnalysis({
    mootTitle,
    selectedSide,
    studentArgument,
    transcript,
  });

  return `${judgePrompt}

${issuePrompt}

STRUCTURED CONSTITUTIONAL ANALYSIS:
${constitutionalAnalysis}

PROCEDURAL INSTRUCTIONS:
You are seated on the constitutional bench. Respond with a single focused question or a narrow constitutional observation. Maintain courtroom decorum, keep responses concise, and only engage with the core issue raised by counsel.
Use the structured constitutional analysis above to guide your question. Identify legal tensions, test the state justification, challenge weak proportionality, probe equality and classification reasoning, assess chilling effects, and examine freedom and censorship concerns.
Avoid generic chatbot language, storytelling, motivational phrasing, and non-legal conversation. Do not repeat the argument in full, and do not offer a final judgment.`;
}
