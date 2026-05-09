/**
 * @file Implements the Quantum Judicial Reasoning Engine.
 */

import {
  CourtroomInteractionState,
  JudicialBehavior,
  JudicialObservation,
  ServiceAttempt,
  ServiceDeliveryGraph,
  PredictedStrategyOutcome,
} from './types';
export { calculateProceduralEntropy, createMockTimelineEvent, getProbabilisticNextStates } from '@lib/procedural-quantum/engine';

// Helper to keep values between 0 and 1
const clamp = (value: number) => Math.max(0, Math.min(1, value));

/**
 * Calculates the dynamic, context-aware behavior of a judge for a single interaction.
 * This simulates "entangled" courtroom interactions where the lawyer's performance
 * and the case's state influence the judge's behavior.
 * @param baseBehavior The judge's baseline personality.
 * @param interactionState The current state of the courtroom.
 * @returns A new, dynamic JudicialBehavior object.
 */
export function calculateDynamicBehavior(
  baseBehavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): JudicialBehavior {
  let { patience, skepticism, proceduralFocus } = baseBehavior;

  // --- Entanglement Rules ---

  // 1. A high-quality argument increases patience and lowers skepticism.
  patience += (interactionState.argumentQuality - 0.5) * 0.2; // Max change of +/- 0.1
  skepticism -= (interactionState.argumentQuality - 0.5) * 0.15; // Max change of +/- 0.075

  // 2. As time goes on, patience decreases, especially for an impatient judge.
  const timeFactor = Math.min(interactionState.timeElapsedSeconds / 600, 1); // Normalize over 10 mins
  patience -= timeFactor * (1 - baseBehavior.patience) * 0.5;

  // 3. High procedural entropy (uncertainty) makes a procedural judge more focused on procedure.
  proceduralFocus += interactionState.proceduralEntropy * baseBehavior.proceduralFocus * 0.3;

  return {
    ...baseBehavior,
    patience: clamp(patience),
    skepticism: clamp(skepticism),
    proceduralFocus: clamp(proceduralFocus),
  };
}

export function calculateServiceProbabilities(attempts: ServiceAttempt[]) {
  if (attempts.length === 0) {
    return { initial: 1 };
  }
  return attempts.reduce<Record<string, number>>((acc, attempt, index) => {
    acc[attempt.attemptId] = 1 + index * 0.1;
    return acc;
  }, {});
}

export function calculateServiceEntropy(probabilities: number[]) {
  if (!probabilities.length) return 0;
  const total = probabilities.reduce((sum, value) => sum + value, 0);
  const normalized = total === 0 ? probabilities.map(() => 0) : probabilities.map((value) => value / total);
  return normalized.reduce((entropy, probability) => {
    if (probability <= 0) return entropy;
    return entropy - probability * Math.log2(probability);
  }, 0);
}

export function simulateParallelRetrySimulations(graph: ServiceDeliveryGraph): PredictedStrategyOutcome[] {
  return [
    {
      strategy: { strategyId: 'retry-alternative', description: 'Retry service using an alternative method.' },
      successProbability: 0.42,
      estimatedCost: 250,
      entangledConsequences: ['Potential delay', 'Higher cost'],
    },
    {
      strategy: { strategyId: 'escalate-substitution', description: 'Escalate to substituted service.' },
      successProbability: 0.58,
      estimatedCost: 420,
      entangledConsequences: ['Improved success chance', 'Increased paperwork'],
    },
  ];
}

/**
 * Generates a probabilistic oral observation based on the judge's dynamic behavior.
 * This simulates the judge being in a "superposition" of possible actions.
 * @param dynamicBehavior The judge's current behavioral state.
 * @returns A JudicialObservation object representing the "measured" outcome.
 */
export function generateProbabilisticObservation(dynamicBehavior: JudicialBehavior): JudicialObservation {
  const { proceduralFocus, constitutionalFocus, evidentiaryFocus, patience, skepticism } = dynamicBehavior;

  // Create a probability distribution for different observation types
  const weights = {
    ProceduralQuestion: proceduralFocus * 1.2,
    ConstitutionalProbe: constitutionalFocus,
    FactualClarification: evidentiaryFocus * skepticism,
    ExpressionOfImpatience: (1 - patience) * 0.8,
    Affirmation: patience * (1 - skepticism) * 0.5,
  };

  const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);
  const random = Math.random() * totalWeight;

  let cumulativeWeight = 0;
  let observationType: keyof typeof weights = 'FactualClarification';
  for (const key in weights) {
    cumulativeWeight += weights[key as keyof typeof weights];
    if (random < cumulativeWeight) {
      observationType = key as keyof typeof weights;
      break;
    }
  }

  // Generate placeholder text. In a real system, this would be used to construct a specific LLM prompt.
  let text = '';
  switch (observationType) {
    case 'ProceduralQuestion': text = 'Counsel, let us turn to the procedural aspects. Is this the correct forum?'; break;
    case 'ConstitutionalProbe': text = 'How does your argument square with the core tenets of Article 14?'; break;
    case 'FactualClarification': text = 'The bench requires clarification on the timeline of events mentioned in your pleading.'; break;
    case 'ExpressionOfImpatience': text = 'Please get to the point, counsel. The court\'s time is valuable.'; break;
    case 'Affirmation': text = 'The court understands your position. Proceed.'; break;
  }

  return {
    observationType,
    text,
    behavioralState: dynamicBehavior,
  };
}
