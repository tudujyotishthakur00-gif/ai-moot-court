import { CaseState, LitigationStage } from './types';
import { VALID_TRANSITIONS } from './transitions';

export class LitigationStateMachine {
  private state: CaseState;

  constructor(caseId: string, initialStage: LitigationStage = LitigationStage.DRAFTING) {
    this.state = {
      caseId,
      currentStage: initialStage,
      history: [],
    };
  }

  public getCurrentStage(): LitigationStage {
    return this.state.currentStage;
  }

  public getState(): Readonly<CaseState> {
    return this.state;
  }

  public canTransitionTo(targetStage: LitigationStage): boolean {
    return VALID_TRANSITIONS[this.state.currentStage].includes(targetStage);
  }

  public moveToNextStage(reason?: string): LitigationStage {
    const [nextStage] = VALID_TRANSITIONS[this.state.currentStage];
    if (!nextStage) {
      throw new Error(`No valid next stage from ${this.state.currentStage}.`);
    }
    return this.moveToStage(nextStage, { reason });
  }

  public moveToStage(targetStage: LitigationStage, options: { reason?: string } = {}): LitigationStage {
    const currentStage = this.state.currentStage;
    if (!this.canTransitionTo(targetStage)) {
      throw new Error(`Invalid procedural jump: Cannot transition from ${currentStage} to ${targetStage}.`);
    }

    this.state = {
      ...this.state,
      currentStage: targetStage,
      history: [
        ...this.state.history,
        {
          from: currentStage,
          to: targetStage,
          timestamp: new Date(),
          reason: options.reason,
        },
      ],
    };

    return targetStage;
  }
}
