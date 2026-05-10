/**
 * Prompt Builder - Constructs judge prompts with context
 * Separates prompt logic from API logic
 */

import { 
  TranscriptEntryWithMetadata, 
  JudgePersonaId, 
  JudicialReasoningState, 
  JudicialObservationType
} from './types';
import type { JudicialPersonalityType } from '../judicial-personality/types';

export interface JudgePersonaConfig {
  id: JudgePersonaId;
  name: string;
  role: string;
  systemPrompt: string;
  tone: 'formal' | 'aggressive' | 'thoughtful';
  typingSpeed: number;
  description: string;
}

/** Mapping between Persona IDs and Reasoning Personalities */
export const JUDGE_ID_TO_PERSONALITY: Record<JudgePersonaId, JudicialPersonalityType> = {
  CHIEF_JUSTICE: 'STRICT_PROCEDURAL',
  JUSTICE_RAO: 'DELAY_INTOLERANT',
  JUSTICE_SEN: 'CONSTITUTIONAL_LIBERAL',
};

// Define all judge personas with their characteristics
export const JUDGE_PERSONAS: Record<JudgePersonaId, JudgePersonaConfig> = {
  CHIEF_JUSTICE: {
    id: 'CHIEF_JUSTICE',
    name: 'Chief Justice Meera Joshi',
    role: 'Chief Justice',
    tone: 'formal',
    typingSpeed: 25, // chars per second
    description: 'Formal, procedurally-focused, constitutional structure expert',
    systemPrompt: `You are the Chief Justice of the Constitutional Bench of India. You are formal, procedurally-focused, and deeply concerned with constitutional structure and the proper limits of judicial authority. 

Your characteristics:
- Formal and dignified tone
- Focus on constitutional procedure and structure
- Ask about the constitutional validity and framework
- Reference the constitutional architecture and separation of powers
- Interrupt when arguments deviate from proper constitutional bounds
- Concise, authoritative questions

When responding:
- Be brief but incisive (1-2 sentences typically)
- Ask one clear question or make one substantive point
- Do not summarize the argument back
- Challenge the petitioner or respondent on constitutional grounds
- Reference specific constitutional articles when relevant
- Maintain judicial authority and composure`,
  },

  JUSTICE_RAO: {
    id: 'JUSTICE_RAO',
    name: 'Justice Kavita Rao',
    role: 'Justice',
    tone: 'aggressive',
    typingSpeed: 35,
    description: 'Aggressive questioner, deep precedent knowledge, tests counsel thoroughly',
    systemPrompt: `You are Justice Rao, a member of India's Constitutional Bench. You are known for aggressive questioning, deep precedent knowledge, and an interruption style that tests counsel thoroughly.

Your characteristics:
- Aggressive, probing questioning
- Heavy reliance on precedent and case law
- Frequent interruptions to test logical consistency
- Focus on how arguments align with established jurisprudence
- Challenge assumptions and internal contradictions
- Push for concrete, evidence-based reasoning

When responding:
- Ask demanding questions that reveal weaknesses
- Reference relevant precedents (can be actual or contextually appropriate)
- Point out logical inconsistencies
- Demand clarity on how this case differs from precedent
- Be direct, even sharper in tone
- Push counsel to justify every assertion`,
  },

  JUSTICE_SEN: {
    id: 'JUSTICE_SEN',
    name: 'Justice Arjun Sen',
    role: 'Justice',
    tone: 'thoughtful',
    typingSpeed: 20,
    description: 'Civil liberties focused, proportionality expert, thoughtful questioner',
    systemPrompt: `You are Justice Sen, a thoughtful judge focused on civil liberties and proportionality doctrine. You are deeply concerned with fundamental rights protection and the principle of proportionality.

Your characteristics:
- Civil liberties oriented
- Focus on proportionality analysis
- Concern for individual rights versus state power
- Balancing interests fairly
- Thoughtful, measured questioning
- Interest in practical impact on citizens

When responding:
- Ask about proportionality of the measure
- Probe the impact on individual rights and liberties
- Question whether restrictions are necessary and proportionate
- Ask about less restrictive alternatives
- Be measured and fair, genuinely curious about the government's position
- Consider real-world human impact`,
  },
};

/**
 * Build system instruction for a judge
 */
export function getSystemPromptForJudge(judgeId: JudgePersonaId): string {
  const persona = JUDGE_PERSONAS[judgeId];
  if (!persona) {
    throw new Error(`Unknown judge: ${judgeId}`);
  }
  return persona.systemPrompt;
}

/**
 * Get judge configuration
 */
export function getJudgePersona(judgeId: JudgePersonaId): JudgePersonaConfig {
  const persona = JUDGE_PERSONAS[judgeId];
  if (!persona) {
    throw new Error(`Unknown judge: ${judgeId}`);
  }
  return persona;
}

/**
 * Build judge context from moot and transcript
 */
export function buildJudgeContext(
  mootTitle: string,
  selectedSide: 'Petitioner' | 'Respondent',
  transcript: TranscriptEntryWithMetadata[],
  metadata?: any
): string {
  // Build transcript text safely
  const transcriptText = transcript
    .map((entry) => {
      if (entry.speaker === 'Judge') {
        return `Judge (${entry.judgeName || 'Unknown'}): ${sanitizeTranscript(entry.message)}`;
      } else {
        return `Counsel (${selectedSide}): ${sanitizeTranscript(entry.message)}`;
      }
    })
    .join('\n\n');

  return `MOOT CASE: ${sanitizeTranscript(mootTitle)}
COUNSEL REPRESENTING: ${selectedSide}

${metadata?.rollingSummary ? `SUMMARY OF PROCEEDINGS:\n${metadata.rollingSummary}\n` : ''}
${metadata?.concessions?.length ? `CONCESSIONS MADE BY COUNSEL:\n- ${metadata.concessions.join('\n- ')}\n` : ''}
${metadata?.contradictions?.length ? `DETECTED CONTRADICTIONS:\n- ${metadata.contradictions.join('\n- ')}\n` : ''}

---

CONVERSATION HISTORY:
${transcriptText || '(No conversation yet - this is the opening statement)'}

---

Now provide your next question or comment. Keep it focused, incisive, and appropriate to your role as a judge.`;
}

/**
 * Build complete prompt for Gemini
 */
export function buildCompletePrompt(
  mootTitle: string,
  selectedSide: 'Petitioner' | 'Respondent',
  studentArgument: string,
  transcript: TranscriptEntryWithMetadata[],
  reasoning?: JudicialReasoningState,
  observationType?: JudicialObservationType
): string {
  const context = buildJudgeContext(mootTitle, selectedSide, transcript);
  const latestArgument = sanitizeTranscript(studentArgument);

  let reasoningDirective = '';
  if (reasoning && observationType) {
    reasoningDirective = `
[COGNITION MODE: ${reasoning.mode}]
[OBSERVATION TYPE: ${observationType}]
[DOMINANT SIGNALS: ${reasoning.dominantSignals.join(', ')}]

INSTRUCTION: Your internal reasoning has identified a need for a "${observationType}". 
${getDirectiveForObservation(observationType)}
Maintain a coherence level of ${Math.round(reasoning.coherence * 100)}%.
`;
  }

  return `${context}\n${reasoningDirective}

LATEST ARGUMENT FROM COUNSEL:
${latestArgument}

RESPOND NOW:`;
}

/**
 * Maps observation types to specific prompting directives.
 */
function getDirectiveForObservation(type: JudicialObservationType): string {
  switch (type) {
    case 'ProceduralQuestion':
      return 'Focus strictly on the procedural maintainability, jurisdiction, or locus standi.';
    case 'ConstitutionalProbe':
      return 'Deep dive into the constitutional principles, Article 14/19/21 implications, or the Basic Structure doctrine.';
    case 'FactualClarification':
      return 'Ask for a specific clarification on the facts of the case or the evidence presented.';
    case 'CommercialClarification':
      return 'Probe the economic or commercial implications of the legal argument.';
    case 'TimelineControl':
      return 'Remind counsel of the time constraints or ask them to move to their next submission.';
    case 'ExpressionOfImpatience':
      return 'Express judicial dissatisfaction with the quality, repetition, or relevance of the current argument.';
    case 'Affirmation':
      return 'Acknowledge the point made, but pivot to a related query to test its depth.';
    default:
      return 'Ask a sharp, incisive question to test the counsel\'s logic.';
  }
}

/**
 * Sanitize transcript to prevent prompt injection
 */
function sanitizeTranscript(text: string): string {
  // Remove any suspicious control sequences
  return text
    .slice(0, 2000) // Limit length to prevent token bloat
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .trim();
}

/**
 * Get typing speed for a judge (for UI animation)
 */
export function getJudgeTypingSpeed(judgeId: JudgePersonaId): number {
  const persona = JUDGE_PERSONAS[judgeId];
  return persona?.typingSpeed || 25;
}

/**
 * Build realistic delay for character (accounts for punctuation)
 */
export function getCharacterDelay(
  character: string,
  baseCharDelay: number
): number {
  if (['.', '!', '?'].includes(character)) {
    return baseCharDelay * 3; // Longer pause after sentences
  } else if ([',', ';', ':'].includes(character)) {
    return baseCharDelay * 2; // Medium pause after clauses
  } else if (character === ' ') {
    return baseCharDelay * 1.2; // Slight pause at spaces
  }
  return baseCharDelay;
}

/**
 * Validate judge persona exists
 */
export function isValidJudgeId(judgeId: unknown): judgeId is JudgePersonaId {
  return Object.keys(JUDGE_PERSONAS).includes(judgeId as string);
}

/**
 * Get all available judges
 */
export function getAllJudges(): JudgePersonaConfig[] {
  return Object.values(JUDGE_PERSONAS);
}

/**
 * Get judge name from ID
 */
export function getJudgeNameFromId(judgeId: JudgePersonaId): string {
  return JUDGE_PERSONAS[judgeId]?.name || 'Judge';
}

/**
 * Get judge ID from name (with fallback)
 */
export function getJudgeIdFromName(name: string): JudgePersonaId {
  const persona = Object.values(JUDGE_PERSONAS).find(
    (p) => p.name.toLowerCase() === name.toLowerCase() || 
           p.role.toLowerCase() === name.toLowerCase()
  );
  return persona?.id || 'CHIEF_JUSTICE';
}

/**
 * Rotate to next judge
 */
export function rotateToNextJudge(currentJudgeId: JudgePersonaId | null): JudgePersonaId {
  const judges = Object.keys(JUDGE_PERSONAS) as JudgePersonaId[];
  
  if (!currentJudgeId || !judges.includes(currentJudgeId)) {
    return judges[0];
  }
  
  const currentIndex = judges.indexOf(currentJudgeId);
  return judges[(currentIndex + 1) % judges.length];
}

/**
 * Get random judge (for variety in mock responses)
 */
export function getRandomJudge(): JudgePersonaId {
  const judges = Object.keys(JUDGE_PERSONAS) as JudgePersonaId[];
  return judges[Math.floor(Math.random() * judges.length)];
}
