import { ScoreState, TranscriptEntry, MootSide } from '@types';

const judgeResponses: string[] = [
  'The bench acknowledges the argument but seeks a sharper link to precedent.',
  'Could you clarify how that reasoning impacts the constitutional test?',
  'The court is interested in the proportionality of the measure in dispute.',
  'Explain how this position remains consistent with existing Article 19 jurisprudence.',
  'The bench wishes to hear a stronger connection to procedural fairness.',
];

export function formatTranscriptMessage(message: string): TranscriptEntry {
  return {
    speaker: 'Judge',
    message,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function createStudentEntry(text: string): TranscriptEntry {
  return {
    speaker: 'Student',
    message: text.trim(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export function getJudgeResponse(): TranscriptEntry {
  const index = Math.floor(Math.random() * judgeResponses.length);
  return formatTranscriptMessage(judgeResponses[index]);
}

export function getInitialScore(): ScoreState {
  return {
    total: 74,
    clarity: 16,
    structure: 16,
    precedent: 20,
    presence: 22,
  };
}

export function updateMockScore(score: ScoreState, argument?: string): ScoreState {
  // Contextual scoring based on argument length and complexity
  const argLength = argument?.length ?? 100;
  const baseMultiplier = Math.min(argLength / 50, 1.2);

  const delta = {
    clarity: Math.floor(Math.random() * 3 * baseMultiplier),
    structure: Math.floor(Math.random() * 3 * (0.8 + Math.random() * 0.4)),
    precedent: Math.floor(Math.random() * 2 * baseMultiplier),
    presence: Math.floor(Math.random() * 3 * (0.9 + Math.random() * 0.2)),
  };

  const next: ScoreState = {
    clarity: Math.min(20, score.clarity + delta.clarity),
    structure: Math.min(20, score.structure + delta.structure),
    precedent: Math.min(25, score.precedent + delta.precedent),
    presence: Math.min(25, score.presence + delta.presence),
    total: 0,
  };

  next.total = next.clarity + next.structure + next.precedent + next.presence;
  return next;
}

export function getMockEvaluation(): { strengths: string[]; weaknesses: string[]; categoryBreakdown: Record<string, number> } {
  return {
    strengths: ['Strong legal reasoning', 'Clear structure', 'Confident courtroom presence'],
    weaknesses: ['Need tighter precedent synthesis', 'Balance argument with proportionality analysis'],
    categoryBreakdown: {
      Clarity: 18,
      Structure: 17,
      Precedent: 21,
      Presence: 23,
    },
  };
}

export function formatResultScore(score: ScoreState) {
  return {
    total: score.total,
    clarity: score.clarity,
    structure: score.structure,
    precedent: score.precedent,
    presence: score.presence,
  };
}
