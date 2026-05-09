/**
 * @file Manages the generation and prediction of a case's procedural timeline
 * using the quantum-inspired engine.
 */

import { LitigationStateMachine, LitigationStage } from '@lib/litigation';
import { ProceduralPath, TimelineEvent } from '@lib/procedural-quantum/types';
import {
  calculateProceduralEntropy,
  createMockTimelineEvent,
  getProbabilisticNextStates,
} from './engine';

/**
 * Orchestrates the procedural simulation of a case, generating a timeline
 * of events with quantum-inspired metrics and predicting future paths.
 */
export class ProceduralTimelineManager {
  private caseId: string;
  private stateMachine: LitigationStateMachine;
  public timeline: TimelineEvent[] = [];

  constructor(caseId: string, initialStage: LitigationStage = LitigationStage.DRAFTING) {
    this.caseId = caseId;
    this.stateMachine = new LitigationStateMachine(caseId, initialStage);
    this.recordCurrentStageAsEvent();
  }

  /**
   * Advances the case to the next stage and records it on the timeline.
   * @param targetStage An optional explicit stage to move to.
   */
  public advance(targetStage?: LitigationStage) {
    if (targetStage) {
      this.stateMachine.moveToStage(targetStage);
    } else {
      this.stateMachine.moveToNextStage();
    }
    this.recordCurrentStageAsEvent();
  }

  /**
   * Predicts the next N possible procedural paths using the quantum engine.
   * This simulates superposition by showing multiple potential futures.
   * @param depth The number of future steps to predict.
   * @returns An array of possible procedural paths, each with an overall probability.
   */
  public predictFuturePaths(depth: number = 3): ProceduralPath[] {
    const finalPaths: ProceduralPath[] = [];
    const currentStage = this.stateMachine.getCurrentStage();

    const findPathsRecursive = (
      stage: LitigationStage,
      currentPath: TimelineEvent[],
      currentProbability: number,
      currentDepth: number
    ) => {
      if (currentDepth === 0) {
        if (currentPath.length > 0) {
          finalPaths.push({ path: currentPath, overallProbability: currentProbability });
        }
        return;
      }

      const nextStates = getProbabilisticNextStates(stage);
      if (nextStates.size === 0) {
        if (currentPath.length > 0) {
          finalPaths.push({ path: currentPath, overallProbability: currentProbability });
        }
        return;
      }

      for (const [nextStage, probability] of nextStates.entries()) {
        const nextProbabilities = Array.from(getProbabilisticNextStates(nextStage).values());
        const entropy = calculateProceduralEntropy(nextProbabilities);
        const event = createMockTimelineEvent(this.caseId, nextStage, probability, entropy);

        findPathsRecursive(
          nextStage,
          [...currentPath, event],
          currentProbability * probability,
          currentDepth - 1
        );
      }
    };

    findPathsRecursive(currentStage, [], 1, depth);
    return finalPaths;
  }

  private recordCurrentStageAsEvent() {
    const currentStage = this.stateMachine.getCurrentStage();
    const nextStates = getProbabilisticNextStates(currentStage);
    const probabilities = Array.from(nextStates.values());
    const entropy = calculateProceduralEntropy(probabilities);
    const lastWeight = this.timeline[this.timeline.length - 1]?.quantumWeight ?? 1;

    const event = createMockTimelineEvent(this.caseId, currentStage, lastWeight, entropy);
    this.timeline.push(event);
  }
}