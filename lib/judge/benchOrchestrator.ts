import {
  JudicialPersonalityManager,
  JudicialObservation,
  CourtroomInteractionState,
} from '../judicial-personality';
import type { JudicialPersonalityType } from '../judicial-personality/types';
import type { JudgePersonaId } from './types';

// A simple map for ideological splits. This can be expanded.
const IDEOLOGICAL_SPLITS: [JudicialPersonalityType, JudicialPersonalityType][] = [
  ['CONSTITUTIONAL_LIBERAL', 'STRICT_PROCEDURAL'],
  ['DELAY_INTOLERANT', 'CONSTITUTIONAL_LIBERAL'],
];

// Map JudgePersonaId to the personality engine's type
const personaToPersonalityMap: Record<JudgePersonaId, JudicialPersonalityType> = {
  CHIEF_JUSTICE: 'STRICT_PROCEDURAL',
  JUSTICE_RAO: 'DELAY_INTOLERANT',
  JUSTICE_SEN: 'CONSTITUTIONAL_LIBERAL',
};

interface BenchReaction {
  judgeId: JudgePersonaId;
  observation: JudicialObservation;
  isInterruption: boolean;
  interventionScore: number;
}

export interface SpeakingTurn {
  judgeId: JudgePersonaId;
  isInterruption: boolean;
  observation: JudicialObservation;
}

/**
 * BenchOrchestrator
 * Implements Phase 3B: Multi-Judge Bench Intelligence.
 * Manages the interactions and sequence of multiple judges on a panel.
 */
export class BenchOrchestrator {
  private judges: JudgePersonaId[];
  private personalityManagers: Map<JudgePersonaId, JudicialPersonalityManager>;

  constructor(benchComposition: JudgePersonaId[]) {
    this.judges = benchComposition;
    this.personalityManagers = new Map();
    for (const judgeId of this.judges) {
      const personalityType = personaToPersonalityMap[judgeId];
      if (personalityType) {
        this.personalityManagers.set(judgeId, new JudicialPersonalityManager(personalityType));
      }
    }
  }

  /**
   * Decides which judge(s) should react to the current argument by simulating each judge's cognitive state.
   */
  public planBenchReaction(interaction: CourtroomInteractionState): SpeakingTurn[] {
    const reactions: BenchReaction[] = [];

    // 1. Simulate each judge's internal reaction to the argument
    for (const judgeId of this.judges) {
      const manager = this.personalityManagers.get(judgeId);
      if (manager) {
        const observation = manager.generateObservation(interaction);
        const interventionScore = this.calculateInterventionScore(observation);
        reactions.push({ judgeId, observation, isInterruption: false, interventionScore });
      }
    }

    // 2. Sort judges by their desire to intervene
    const sortedReactions = reactions.sort((a, b) => b.interventionScore - a.interventionScore);

    if (sortedReactions.length === 0) {
      return [];
    }

    // 3. Build the speaking plan
    const speakingPlan: SpeakingTurn[] = [];
    const primarySpeaker = sortedReactions[0];
    speakingPlan.push({
      judgeId: primarySpeaker.judgeId,
      isInterruption: primarySpeaker.observation.behavioralState.interventionRate > 0.7, // Interrupt if highly agitated
      observation: primarySpeaker.observation,
    });

    // 4. Decide if a second judge will interrupt or follow up
    if (sortedReactions.length > 1) {
      const secondarySpeaker = sortedReactions[1];
      const primaryPersonality = personaToPersonalityMap[primarySpeaker.judgeId];
      const secondaryPersonality = personaToPersonalityMap[secondarySpeaker.judgeId];

      const isIdeologicalSplit = this.checkIdeologicalSplit(primaryPersonality, secondaryPersonality);
      const wantsToInterrupt = secondarySpeaker.interventionScore > 0.6; // High threshold for a second speaker

      if (wantsToInterrupt) {
        speakingPlan.push({
          judgeId: secondarySpeaker.judgeId,
          isInterruption: true, // A second speaker is always an interruption
          observation: secondarySpeaker.observation,
        });
      }
    }

    return speakingPlan;
  }

  /**
   * Calculates a score representing a judge's urgency to speak.
   */
  private calculateInterventionScore(observation: JudicialObservation): number {
    const behavior = observation.behavioralState;
    let score = behavior.interventionRate;

    // Certain observations have higher intrinsic urgency
    switch (observation.observationType) {
      case 'ExpressionOfImpatience': score += 0.3; break;
      case 'SkepticalInterjection': score += 0.2; break;
      case 'ProceduralQuestion': score += 0.15; break;
    }

    // Lower patience significantly increases urgency
    score += (1 - behavior.patience) * 0.5;

    return Math.min(1, score);
  }

  /**
   * Simulates ideological tension between judges.
   */
  private checkIdeologicalSplit(p1: JudicialPersonalityType, p2: JudicialPersonalityType): boolean {
    return IDEOLOGICAL_SPLITS.some(pair => (pair.includes(p1) && pair.includes(p2)));
  }

  public getBenchSize(): number {
    return this.judges.length;
  }
}

export const DEFAULT_CONSTITUTIONAL_BENCH = new BenchOrchestrator([
  'CHIEF_JUSTICE',
  'JUSTICE_RAO',
  'JUSTICE_SEN',
]);