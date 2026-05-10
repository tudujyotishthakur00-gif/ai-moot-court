import { BEHAVIORAL_PROBABILITY_MATRIX } from './behaviorMatrix';
import type {
  JudicialBehavior,
  CourtroomInteractionState,
  JudicialPersonalityType,
  JudicialObservation,
  JudicialObservationType,
} from './types';
import { MemoryType, type MemoryEntry } from '@lib/judge/judicialMemoryTypes';

/**
 * The "Quantum Judicial Reasoning Engine".
 * Contains low-level functions for calculating dynamic behavior and generating probabilistic observations.
 */

/**
 * Calculates a judge's dynamic behavior by "entangling" their baseline personality
 * with the current state of the courtroom interaction.
 * @param baseBehavior The judge's static personality from the matrix.
 * @param interactionState The current state of the hearing.
 * @returns A new, dynamic JudicialBehavior object.
 */
export function calculateDynamicBehavior(
  baseBehavior: JudicialBehavior,
  interactionState: CourtroomInteractionState,
): JudicialBehavior {
  // Destructure all properties to create a mutable working copy of the behavior state.
  let { patience, skepticism, proceduralFocus, constitutionalFocus, evidentiaryFocus } = baseBehavior;

  // Entanglement: Argument quality affects patience and skepticism.
  // A high-quality argument increases patience and lowers skepticism.
  patience += (interactionState.argumentQuality - 0.5) * 0.2;
  skepticism -= (interactionState.argumentQuality - 0.5) * 0.3;

  // --- Pressure Escalation on Weak Arguments ---
  if (interactionState.argumentQuality < 0.4) {
    patience -= 0.15; // Sharply decrease patience
    skepticism += 0.2; // Sharply increase skepticism
  }

  // Entanglement: Time elapsed affects patience.
  const timeFactor = Math.min(interactionState.timeElapsedSeconds / 300, 1); // Max effect at 5 mins
  patience -= timeFactor * (1 - baseBehavior.patience) * 0.5;

  // Entanglement: Procedural chaos increases focus on procedure and skepticism.
  proceduralFocus += interactionState.proceduralEntropy * 0.2;
  skepticism += interactionState.proceduralEntropy * 0.15;

  // --- NEW (Phase 3C): Entanglement with Advocate State ---
  const { advocateConfidence = 0.7, advocateFatigue = 0 } = interactionState;

  // A confident advocate invites more skepticism. A shaken one might get less.
  skepticism += (advocateConfidence - 0.5) * 0.15;

  // Advocate fatigue wears down the judge's patience, especially for delay-intolerant judges.
  patience -= advocateFatigue * (1 - baseBehavior.patience) * 0.4;

  // NEW: Entanglement with Litigation Stage. The current stage of the hearing
  // sharpens the judge's focus on relevant aspects.
  switch (interactionState.litigationStage) {
    case 'EVIDENCE':
      // When discussing evidence, focus is on that.
      evidentiaryFocus += 0.3;
      proceduralFocus -= 0.1; // Slightly less focus on pure procedure

      // Behavior changes based on examination type.
      if (interactionState.currentExaminationType === 'CROSS_EXAMINATION') {
        // During cross-examination, skepticism is high to test the witness's credibility.
        skepticism += 0.25;
        patience -= 0.1; // Cross-examinations can be tedious.
      } else if (interactionState.currentExaminationType === 'EXAMINATION_IN_CHIEF') {
        // During examination-in-chief, focus is on procedural correctness (e.g., no leading questions).
        proceduralFocus += 0.2;
      }
      break;
    case 'ISSUES':
      // When framing issues, the constitutional core is most important.
      constitutionalFocus += 0.2;
      break;
    case 'INTERIM_RELIEF':
      // Interim relief hearings are urgent and focus on prima facie strength and potential harm.
      proceduralFocus += 0.15; // Is the application proper?
      constitutionalFocus += 0.1; // Is there a prima facie rights violation?
      patience -= 0.1; // Urgency reduces patience.
      break;
    case 'ARGUMENTS':
      // During general arguments, skepticism is naturally heightened.
      skepticism += 0.05;
      break;
    case 'JUDGMENT':
      // During judgment pronouncement, the judge is formal and not open to debate.
      proceduralFocus += 0.4; // Focus is on the formal act of pronouncement.
      patience = 0.1; // Very low patience for interruptions.
      skepticism = 0.1; // Not skeptical, but declarative.
      break;
  }

  // Clamp values to be within [0, 1]
  const clamp = (val: number) => Math.max(0, Math.min(1, val));

  return {
    proceduralFocus: clamp(proceduralFocus),
    constitutionalFocus: clamp(constitutionalFocus),
    evidentiaryFocus: clamp(evidentiaryFocus),
    patience: clamp(patience),
    skepticism: clamp(skepticism),
  };
}

/**
 * Generates a probabilistic judicial observation based on the judge's dynamic state.
 * This simulates "measuring" the quantum state to collapse it into a single action.
 * @param dynamicBehavior The judge's current, context-aware behavioral state.
 * @returns A JudicialObservation representing the chosen action.
 */
export function generateProbabilisticObservation(
  dynamicBehavior: JudicialBehavior,
  memories: readonly MemoryEntry[] = [],
): JudicialObservation {
  const { proceduralFocus, constitutionalFocus, evidentiaryFocus, patience, skepticism } = dynamicBehavior;

  // Create a probability distribution over possible actions
  const actions: { type: JudicialObservationType; weight: number; text: string; followUpToEventId?: string }[] = [
    { type: 'ProceduralQuestion', weight: proceduralFocus, text: 'Ask a question about procedure or jurisdiction.' },
    { type: 'ConstitutionalProbe', weight: constitutionalFocus, text: 'Probe the constitutional basis of the argument.' },
    { type: 'EvidentiaryChallenge', weight: evidentiaryFocus, text: 'Challenge the evidentiary basis for a claim.' },
    { type: 'SkepticalInterjection', weight: skepticism * 0.8, text: 'Express skepticism or doubt about the argument.' },
    { type: 'ExpressionOfImpatience', weight: (1 - patience) * 0.7, text: 'Express impatience and urge counsel to move on.' },
    { type: 'FactualClarification', weight: 0.3, text: 'Ask for a clarification of the facts presented.' },
  ];

  // --- Adaptive Questioning Logic ---
  // 1. Check for contradictions to generate follow-up questions.
  const recentContradiction = memories.find(m => m.type === MemoryType.CONTRADICTION);
  if (recentContradiction) {
    actions.push({
      type: 'SkepticalInterjection',
      weight: 1.5, // High weight to prioritize this
      text: `Formulate a skeptical question that directly addresses the contradiction you've noted: "${recentContradiction.content.substring(0, 150)}..."`,
      followUpToEventId: recentContradiction.relatedEventIds?.[0],
    });
  }

  // 2. Check for weak arguments to escalate pressure.
  const recentArgumentAnalysis = memories.find(m => m.type === MemoryType.ADVOCATE_RESPONSE_ANALYSIS);
  if (recentArgumentAnalysis && recentArgumentAnalysis.relevance < 0.4) { // relevance is the quality score
    actions.push({
      type: 'ConstitutionalProbe',
      weight: 1.2, // High weight
      text: `The last argument was weak (quality: ${recentArgumentAnalysis.relevance.toFixed(2)}). Escalate pressure with a difficult follow-up question on a core constitutional issue.`,
      followUpToEventId: recentArgumentAnalysis.relatedEventIds?.[0],
    });
  }

  // 3. Handle interruptions - if patience is very low, the judge is more likely to interrupt.
  if (patience < 0.2) {
    actions.push({
      type: 'ExpressionOfImpatience',
      weight: 1.0,
      text: 'Interrupt the counsel. State that they are being repetitive or unclear and demand they get to the point.',
    });
  }

  // Normalize weights and perform a weighted random selection
  const totalWeight = actions.reduce((sum, action) => sum + action.weight, 0);
  let random = Math.random() * totalWeight;

  let chosenAction: (typeof actions)[0] = {
    type: 'FactualClarification',
    text: 'Ask for a clarification of the facts presented.',
  };

  for (const action of actions) {
    if (random < action.weight) {
      chosenAction = action;
      break;
    }
    random -= action.weight;
  }

  return {
    observationType: chosenAction.type,
    text: chosenAction.text,
    behavioralState: dynamicBehavior,
    // @ts-ignore - Assuming JudicialObservation is extended with these fields
    followUpToEventId: chosenAction.followUpToEventId,
  };
}