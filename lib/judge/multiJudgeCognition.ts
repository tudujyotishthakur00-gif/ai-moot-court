import { QuantumIssuFramingEngine, type IssueAnalysisInput, type IssuFramingResult } from '../issue-framing';
import { BenchOrchestrator, DEFAULT_CONSTITUTIONAL_BENCH, type SpeakingTurn } from './benchOrchestrator';
import type { CourtroomInteractionState } from '../judicial-personality/types';
import type { JudgePersonaId, TranscriptEntry } from './types';
import { LitigationStateMachine, mapLitigationStage } from '../litigation';
import { evolveAdvocateState } from '../advocate-evolution';

export interface MultiJudgeCognitiveResult {
  speakingPlan: SpeakingTurnWithPrompt[];
  framingResult: IssuFramingResult;
}

export interface SpeakingTurnWithPrompt extends SpeakingTurn {
  enhancedPrompt: string;
}

/**
 * The core multi-judge cognitive orchestration function. It analyzes the student's argument,
 * simulates the entire bench's reaction, and prepares a plan of who will speak and what they will say.
 *
 * @param studentArgument The latest argument from the student.
 * @param transcript The history of the conversation.
 * @param mootTitle The title of the moot case.
 * @param stateMachine The persistent litigation state machine for the hearing.
 * @returns A MultiJudgeCognitiveResult containing the speaking plan and analysis.
 */
export async function runMultiJudgeCognition(
  studentArgument: string,
  transcript: TranscriptEntry[],
  mootTitle: string,
  stateMachine: LitigationStateMachine,
): Promise<MultiJudgeCognitiveResult> {
  // === PHASE 1: Shared Issue Framing (Understanding the 'What') ===
  const caseId = mootTitle.replace(/\s+/g, '-').toLowerCase();
  const framingEngine = new QuantumIssuFramingEngine(caseId);
  const framingInput: IssueAnalysisInput = {
    caseId,
    description: `${mootTitle}. Current argument: ${studentArgument}`,
    facts: [studentArgument],
    parties: ['Petitioner', 'Respondent'],
    claimsAndDefenses: [studentArgument],
    precedents: [],
    currentStage: 'ISSUES',
  };
  const framingResult = await framingEngine.frameIssues(framingInput);

  // === NEW (Phase 3C): Advocate Evolution Analysis ===
  const advocateState = evolveAdvocateState(transcript);

  // === PHASE 2: Bench-wide Reaction Simulation (Determining the 'Who' and 'How') ===
  const benchOrchestrator = DEFAULT_CONSTITUTIONAL_BENCH; // Use the default 3-judge bench
  const mappedStage = mapLitigationStage(stateMachine.getCurrentStage());

  const interactionState: CourtroomInteractionState = {
    litigationStage: mappedStage,
    argumentQuality: framingResult.confidence,
    timeElapsedSeconds: transcript.length * 30,
    proceduralEntropy: framingResult.overallSystemEntanglement,
    // Add advocate state to the interaction
    advocateConfidence: advocateState.confidence,
    advocateFatigue: advocateState.fatigue,
    advocateMomentum: advocateState.momentum,
  };

  const speakingPlan = benchOrchestrator.planBenchReaction(interactionState);

  // === PHASE 3: Targeted Prompt Generation for each Speaker ===
  const speakingPlanWithPrompts: SpeakingTurnWithPrompt[] = [];
  const framedIssuesSummary = framingResult.framedIssues.map(i => `- ${i.title} (Confidence: ${i.measurement_confidence.toFixed(2)})`).join('\n');

  for (const turn of speakingPlan) {
    const { observation } = turn;
    const enhancedPrompt = `
      The advocate's argument has been analyzed. Key issues identified:\n${framedIssuesSummary}\n
      Your current judicial mindset is: ${observation.observationType}. Your skepticism is at ${(observation.behavioralState.skepticism * 100).toFixed(0)}% and your patience is at ${(observation.behavioralState.patience * 100).toFixed(0)}%.
      Based on this, your task is to: ${observation.text} Keep your response concise and focused on this task.
    `;
    speakingPlanWithPrompts.push({ ...turn, enhancedPrompt });
  }

  return {
    speakingPlan: speakingPlanWithPrompts,
    framingResult,
  };
}