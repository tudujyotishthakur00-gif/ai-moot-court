import { JudgeSideType, TranscriptEntry } from '@lib/ai/types';

export interface BuildIssuePromptArgs {
  mootTitle: string;
  selectedSide: JudgeSideType;
  studentArgument: string;
  transcript: TranscriptEntry[];
}

export function buildIssuePrompt({
  mootTitle,
  selectedSide,
  studentArgument,
  transcript,
}: BuildIssuePromptArgs): string {
  const history = transcript.length
    ? transcript
        .map((entry) => `${entry.speaker}: ${entry.message}`)
        .join('\n')
    : 'No prior transcript available.';

  return `FACTS:
The moot concerns ${mootTitle}. The counsel is representing the ${selectedSide.toLowerCase()} side.

ISSUES:
Describe the constitutional issue raised by the latest argument, including the primary constitutional provision and the key legal tension.

POSITIONS:
- Petitioner: Focus on the arguments in support of the ${selectedSide.toLowerCase()} position.
- State / Respondent: Focus on the countervailing public interest and any state regulatory aims.

LATEST ARGUMENT:
${studentArgument}

TRANSCRIPT HISTORY:
${history}`;
}
