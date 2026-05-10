import { LitigationStateMachine, LitigationStage, CaseState } from '@lib/litigation';
import { stateCache } from '../../stateCache';

/**
 * High-level orchestrator for the entire case lifecycle.
 * This manager owns the LitigationStateMachine and coordinates all procedural actions.
 * It is the single source of truth for a case's progression.
 */
export class CaseLifecycleManager {
  private stateMachine: LitigationStateMachine;

  private constructor(stateMachine: LitigationStateMachine) {
    this.stateMachine = stateMachine;
  }

  /**
   * Retrieves or creates a CaseLifecycleManager for a given case ID.
   * It handles persistence by interacting with a cache/database layer.
   * @param caseId The unique identifier for the case.
   * @returns A promise that resolves to a CaseLifecycleManager instance.
   */
  public static async getManager(caseId: string): Promise<CaseLifecycleManager> {
    // In a real app, this would be an async DB call.
    // For now, we use the synchronous in-memory stateCache.
    let sm = stateCache.getStateMachine(caseId);
    if (!sm) {
      console.log(`[Lifecycle] No existing state machine for case '${caseId}'. Creating new one.`);
      sm = new LitigationStateMachine(caseId, LitigationStage.DRAFTING);
      stateCache.setStateMachine(caseId, sm);
    } else {
      console.log(`[Lifecycle] Loaded state machine for case '${caseId}' at stage '${sm.getCurrentStage()}'.`);
    }
    return new CaseLifecycleManager(sm);
  }

  /**
   * A generic method to advance the state, which persists the change.
   * @param targetStage The stage to move to.
   * @param metadata Optional metadata about the transition.
   */
  private async advanceTo(targetStage: LitigationStage, metadata?: Record<string, any>): Promise<void> {
    this.stateMachine.moveToStage(targetStage, metadata);
    // Persist the updated state machine.
    stateCache.setStateMachine(this.stateMachine.caseId, this.stateMachine);
    console.log(`[Lifecycle] Case '${this.stateMachine.caseId}' advanced to stage '${targetStage}'.`);

    // Here, you could trigger side effects, like notifying other systems.
  }

  // --- Public methods for specific procedural actions ---

  public async fileCase(metadata: { filingDate: string }): Promise<void> {
    await this.advanceTo(LitigationStage.FILED, metadata);
  }

  public async completeScrutiny(passed: boolean, metadata: { defects?: any[] }): Promise<void> {
    const targetStage = passed ? LitigationStage.REGISTERED : LitigationStage.DEFECTS;
    await this.advanceTo(targetStage, metadata);
  }

  public async requestInterimRelief(metadata: { prayer: string }): Promise<void> {
    await this.advanceTo(LitigationStage.INTERIM_RELIEF, metadata);
    // This stage change will be picked up by the cognition engine for the next hearing.
  }

  /**
   * Simulates the "mentioning" of a case for urgent relief, jumping from registration
   * directly to the interim relief stage.
   * @param metadata The reason for the urgent listing.
   */
  public async mentionForUrgentListing(metadata: { reason: string }): Promise<void> {
    await this.advanceTo(LitigationStage.INTERIM_RELIEF, metadata);
  }

  public async concludeInterimRelief(metadata: { order: string }): Promise<void> {
    // After the interim stage, the case proceeds to framing issues.
    await this.advanceTo(LitigationStage.ISSUES, metadata);
  }

  public async concludeArgumentsAndMoveToJudgment(metadata: { argumentsSummary: string }): Promise<void> {
    await this.advanceTo(LitigationStage.JUDGMENT, metadata);
  }

  /**
   * Concludes the judgment stage and moves to the next appropriate stage,
   * such as preparing the decree or opening the path for appeal.
   * @param metadata Contains the final verdict details.
   */
  public async concludeJudgment(metadata: { verdict: string; isAppealable: boolean }): Promise<void> {
    // In a real system, the choice between DECREE and APPEAL might be more complex.
    // For now, we assume a decree is always prepared, and appeal is a possible subsequent step.
    // The state machine allows JUDGMENT -> DECREE or JUDGMENT -> APPEAL. We'll choose DECREE as the default.
    await this.advanceTo(LitigationStage.DECREE, metadata);
  }

  // --- Getters for querying state ---

  public getCurrentStage(): LitigationStage {
    return this.stateMachine.getCurrentStage();
  }

  public getHistory(): readonly CaseState[] {
    return this.stateMachine.getHistory();
  }
}