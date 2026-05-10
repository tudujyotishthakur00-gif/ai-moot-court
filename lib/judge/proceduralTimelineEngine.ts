import { HearingStage, type ProceduralEvent } from './proceduralTimelineTypes';
import { VALID_HEARING_TRANSITIONS } from './proceduralTimelineTransitions';
import { stateCache } from '../../stateCache';

/**
 * Manages the granular procedural flow within a single courtroom hearing.
 * It enforces valid transitions between hearing stages, logs the procedural history,
 * and persists its state via the central cache.
 */
export class ProceduralTimelineEngine {
  private history: ProceduralEvent[] = [];
  public readonly hearingId: string;

  /**
   * Public constructor for flexibility and rehydration from cache.
   * For standard creation/retrieval, prefer the static `getEngine()` method.
   * @param hearingId The unique ID for the hearing.
   * @param initialStage The stage to start at if no history exists.
   */
  public constructor(hearingId: string, initialStage: HearingStage = HearingStage.OPENING) {
    this.hearingId = hearingId;
    if (this.history.length === 0) {
      this.history.push({ stage: initialStage, timestamp: new Date() });
    }
  }

  /**
   * Asynchronously retrieves or creates a ProceduralTimelineEngine for a given hearing ID.
   * This factory method handles persistence by interacting with the state cache.
   * @param hearingId The unique identifier for the hearing.
   * @returns A promise that resolves to a ProceduralTimelineEngine instance.
   */
  public static async getEngine(hearingId: string): Promise<ProceduralTimelineEngine> {
    const cachedEngine = stateCache.getTimelineEngine(hearingId);
    if (cachedEngine) {
      console.log(`[TimelineEngine] Loaded engine for hearing '${hearingId}' from cache.`);
      return cachedEngine;
    }
    console.log(`[TimelineEngine] Creating new engine for hearing '${hearingId}'.`);
    const newEngine = new ProceduralTimelineEngine(hearingId);
    stateCache.setTimelineEngine(hearingId, newEngine);
    return newEngine;
  }

  /**
   * Gets the current procedural stage of the hearing.
   * @returns The current HearingStage.
   */
  public getCurrentStage(): HearingStage {
    return this.history[this.history.length - 1].stage;
  }

  /**
   * Checks if a transition to a target stage is procedurally valid from the current stage.
   * @param targetStage The stage to check for transition validity.
   * @returns True if the transition is valid, false otherwise.
   */
  public canTransitionTo(targetStage: HearingStage): boolean {
    const currentStage = this.getCurrentStage();
    const allowedTransitions = VALID_HEARING_TRANSITIONS.get(currentStage);
    return allowedTransitions?.includes(targetStage) ?? false;
  }

  /**
   * Moves the hearing to a specific stage.
   * By default, it enforces valid transitions. A judge can force a jump.
   * @param targetStage The stage to move to.
   * @param options Optional parameters.
   * @param options.metadata Optional metadata to store with the new state.
   * @param options.force A boolean to bypass transition validation (e.g., for a judge's ruling).
   */
  public moveToStage(targetStage: HearingStage, options: { metadata?: Record<string, any>; force?: boolean } = {}): void {
    if (!options.force && !this.canTransitionTo(targetStage)) {
      throw new Error(`Invalid procedural jump: Cannot transition from ${this.getCurrentStage()} to ${targetStage}.`);
    }
    this.history.push({ stage: targetStage, timestamp: new Date(), metadata: options.metadata });
    // Persist changes to the cache
    stateCache.setTimelineEngine(this.hearingId, this);
    console.log(`[TimelineEngine] Hearing '${this.hearingId}' moved to stage '${targetStage}'.`);
  }

  /**
   * Moves to the next default stage in a linear progression.
   * Throws an error if there is more than one possible next stage (i.e., a branch).
   */
  public moveToNextStage(): void {
    const currentStage = this.getCurrentStage();
    const allowedTransitions = VALID_HEARING_TRANSITIONS.get(currentStage);

    if (!allowedTransitions || allowedTransitions.length === 0) {
      throw new Error(`No valid next stage from ${currentStage}. The hearing may be at a terminal stage.`);
    }

    if (allowedTransitions.length > 1) {
      throw new Error(`Ambiguous transition from ${currentStage}. Use moveToStage() to specify one of: ${allowedTransitions.join(', ')}`);
    }

    this.moveToStage(allowedTransitions[0]);
  }

  /**
   * Returns the complete, immutable procedural history of the hearing.
   * @returns A readonly array of ProceduralEvent objects.
   */
  public getHistory(): readonly ProceduralEvent[] {
    return this.history;
  }

  /**
   * Rehydrates the engine's state from a history of events.
   * This is used by the persistence layer to restore state.
   * @param history The historical array of ProceduralEvent events.
   */
  public rehydrate(history: ProceduralEvent[]): void {
    if (Array.isArray(history) && history.length > 0) {
      this.history = [...history];
    }
  }
}