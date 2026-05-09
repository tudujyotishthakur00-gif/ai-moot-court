import { VALID_TRANSITIONS, LitigationStage } from '@lib/litigation';
import type { TimelineEvent } from './types';

export function calculateProceduralEntropy(probabilities: number[]): number {
  return probabilities.reduce((entropy, probability) => {
    if (probability <= 0) return entropy;
    return entropy - probability * Math.log2(probability);
  }, 0);
}

export function getProbabilisticNextStates(stage: LitigationStage): Map<LitigationStage, number> {
  const nextStages = VALID_TRANSITIONS[stage] ?? [];
  const probability = nextStages.length > 0 ? 1 / nextStages.length : 0;
  return new Map(nextStages.map((nextStage) => [nextStage, probability]));
}

export function createMockTimelineEvent(
  caseId: string,
  stage: LitigationStage,
  quantumWeight: number,
  proceduralEntropyScore: number
): TimelineEvent {
  return {
    id: `${caseId}-${stage}-${Math.random().toString(36).slice(2, 8)}`,
    caseId,
    stage,
    title: stage.replace(/_/g, ' '),
    description: `Case is at the ${stage.toLowerCase().replace(/_/g, ' ')} stage.`,
    timestamp: new Date(),
    proceduralEntropyScore,
    quantumWeight,
  };
}
