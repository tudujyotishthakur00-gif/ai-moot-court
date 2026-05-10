import { LitigationStage, CaseState } from './types';
import { VALID_TRANSITIONS } from './transitions';

/**
 * Manages the procedural lifecycle of a legal case, enforcing valid state transitions.
 */
export class LitigationStateMachine {
  private history: CaseState[] = [];
  public readonly caseId: string;

  constructor(caseId: string, initialStage: LitigationStage = LitigationStage.DRAFTING) {
    this.caseId = caseId;
    if (this.history.length === 0) {
      this.history.push({ stage: initialStage, timestamp: new Date() });
    }
  }

  /**
   * Gets the current procedural stage of the case.
   * @returns The current LitigationStage.
   */
  public getCurrentStage(): LitigationStage {
    return this.history[this.history.length - 1].stage;
  }

  /**
   * Checks if a transition to a target stage is procedurally valid from the current stage.
   * @param targetStage The stage to check for transition validity.
   * @returns True if the transition is valid, false otherwise.
   */
  public canTransitionTo(targetStage: LitigationStage): boolean {
    const currentStage = this.getCurrentStage();
    const allowedTransitions = VALID_TRANSITIONS.get(currentStage);
    return allowedTransitions?.includes(targetStage) ?? false;
  }

  /**
   * Moves the case to a specific stage, if the transition is valid.
   * @param targetStage The stage to move to.
   * @param metadata Optional metadata to store with the new state.
   */
  public moveToStage(targetStage: LitigationStage, metadata?: Record<string, any>): void {
    if (!this.canTransitionTo(targetStage)) {
      throw new Error(`Invalid procedural jump: Cannot transition from ${this.getCurrentStage()} to ${targetStage}.`);
    }
    this.history.push({ stage: targetStage, timestamp: new Date(), metadata });
  }

  /**
   * Moves to the next default stage in a linear progression.
   * Throws an error if there is more than one possible next stage (i.e., a branch).
   */
  public moveToNextStage(): void {
    const currentStage = this.getCurrentStage();
    const allowedTransitions = VALID_TRANSITIONS.get(currentStage);

    if (!allowedTransitions || allowedTransitions.length === 0) {
      throw new Error(`No valid next stage from ${currentStage}. The case may be at a terminal stage.`);
    }

    if (allowedTransitions.length > 1) {
      throw new Error(`Ambiguous transition from ${currentStage}. Use moveToStage() to specify one of: ${allowedTransitions.join(', ')}`);
    }

    this.moveToStage(allowedTransitions[0]);
  }

  /**
   * Returns the complete procedural history of the case.
   * @returns An array of CaseState objects.
   */
  public getHistory(): readonly CaseState[] {
    return this.history;
  }

  /**
   * Rehydrates the state machine from a history of events.
   * @param history The historical array of CaseState events.
   */
  public rehydrate(history: CaseState[]): void {
    this.history = [...history];
  }
}