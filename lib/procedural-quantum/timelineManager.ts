import { LitigationStage, LitigationStateMachine } from '@lib/litigation';
import { calculateProceduralEntropy, createMockTimelineEvent, getProbabilisticNextStates } from './engine';
import type { ProceduralPath, TimelineEvent } from './types';

export class ProceduralTimelineManager {
  private readonly caseId: string;
  private readonly stateMachine: LitigationStateMachine;
  public timeline: TimelineEvent[] = [];

  constructor(caseId: string, initialStage: LitigationStage = LitigationStage.DRAFTING) {
    this.caseId = caseId;
    this.stateMachine = new LitigationStateMachine(caseId, initialStage);
    this.recordCurrentStageAsEvent();
  }

  public advance(targetStage?: LitigationStage): void {
    if (targetStage) {
      this.stateMachine.moveToStage(targetStage);
    } else {
      this.stateMachine.moveToNextStage();
    }
    this.recordCurrentStageAsEvent();
  }

  public predictFuturePaths(depth = 3): ProceduralPath[] {
    const finalPaths: ProceduralPath[] = [];

    const findPathsRecursive = (
      stage: LitigationStage,
      currentPath: TimelineEvent[],
      currentProbability: number,
      currentDepth: number
    ) => {
      const nextStates = getProbabilisticNextStates(stage);
      if (currentDepth === 0 || nextStates.size === 0) {
        if (currentPath.length > 0) finalPaths.push({ path: currentPath, overallProbability: currentProbability });
        return;
      }

      for (const [nextStage, probability] of nextStates.entries()) {
        const entropy = calculateProceduralEntropy(Array.from(getProbabilisticNextStates(nextStage).values()));
        const event = createMockTimelineEvent(this.caseId, nextStage, probability, entropy);
        findPathsRecursive(nextStage, [...currentPath, event], currentProbability * probability, currentDepth - 1);
      }
    };

    findPathsRecursive(this.stateMachine.getCurrentStage(), [], 1, depth);
    return finalPaths;
  }

  private recordCurrentStageAsEvent(): void {
    const currentStage = this.stateMachine.getCurrentStage();
    const entropy = calculateProceduralEntropy(Array.from(getProbabilisticNextStates(currentStage).values()));
    const lastWeight = this.timeline[this.timeline.length - 1]?.quantumWeight ?? 1;
    this.timeline.push(createMockTimelineEvent(this.caseId, currentStage, lastWeight, entropy));
  }
}
