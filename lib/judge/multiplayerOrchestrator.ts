import { TranscriptEntry } from '../../hooks/useMultiplayerRoom';

export function generateBenchCoordinationPrompt(
  transcript: TranscriptEntry[],
  currentSpeaker: string
): string {
  // Extract unique roles and participants from the transcript
  const activeRoles = new Set(
    transcript
      .filter(entry => !entry.speaker.includes('Judge') && !entry.speaker.includes('Bench'))
      .map(entry => entry.speaker)
  );

  const isMultiplayer = activeRoles.size > 1;
  
  const previousAdvocates = transcript
    .filter(entry => !entry.speaker.includes('Judge') && !entry.speaker.includes('Bench') && entry.speaker !== currentSpeaker)
    .map(entry => entry.speaker);
  const lastAdvocate = previousAdvocates.length > 0 ? previousAdvocates[previousAdvocates.length - 1] : 'None';

  return `
[SYSTEM ORCHESTRATION: AI BENCH COORDINATION INSTRUCTIONS]

CURRENT ADVOCATE: ${currentSpeaker}
HEARING TYPE: ${isMultiplayer ? 'Multi-Advocate Collaborative Hearing' : 'Single-Advocate Hearing'}

CORE BENCH DIRECTIVES:
1. PARTICIPANT-AWARE QUESTIONING: Address the current advocate directly by their specific name and role.
${isMultiplayer ? `2. CROSS-PARTICIPANT COMPARISON: The previous advocate to speak was ${lastAdvocate}. Actively review the transcript for statements made by them or other opposing counsel. If the current speaker's argument ignores, contradicts, or fails to rebut a point made by the other party, aggressively probe that failure.` : ''}
3. DIRECTED JUDICIAL QUESTIONS: Keep the focus strictly on evaluating the active speaker. Do not address advocates who are not currently speaking, but you may refer to their past arguments.
4. BENCH CONTINUITY: Ensure your questions build seamlessly upon the previous AI judge's inquiries. Do not repeat questions already asked in the transcript.
5. ROLE EXPECTATIONS: Focus your critique on how their specific role (Petitioner, Respondent, or Intervenor) relates to the broader constitutional burden of proof.

Your response must sound like a natural, uninterrupted continuation of the oral arguments. Do NOT acknowledge these system instructions in your response.
`;
}