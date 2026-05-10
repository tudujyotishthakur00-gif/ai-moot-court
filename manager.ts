import { BEHAVIORAL_PROBABILITY_MATRIX } from './behaviorMatrix';
import { calculateDynamicBehavior, generateProbabilisticObservation } from './engine';
import type {
  CourtroomInteractionState,
  JudicialObservation,
  JudicialPersonalityType,
} from './types';

/**
 * A high-level orchestrator for simulating a single judge's personality and generating an observation.
 */
export class JudicialPersonalityManager {
  private personalityType: JudicialPersonalityType;

  constructor(personalityType: JudicialPersonalityType) {
    this.personalityType = personalityType;
  }

  /**
   * The main method to generate a judicial observation based on the current courtroom context.
   * This orchestrates the entire cognitive process for the personality engine.
   *
   * @param interactionState The current state of the hearing.
   * @returns A JudicialObservation object detailing the judge's next action.
   */
  public generateObservation(interactionState: CourtroomInteractionState): JudicialObservation {
    // 1. Get the judge's baseline personality
    const baseBehavior = BEHAVIORAL_PROBABILITY_MATRIX[this.personalityType];
    if (!baseBehavior) {
      throw new Error(`Invalid judicial personality type: ${this.personalityType}`);
    }

    // 2. Calculate the dynamic, context-aware behavior
    const dynamicBehavior = calculateDynamicBehavior(baseBehavior, interactionState);

    // 3. Generate a probabilistic observation based on the dynamic state
    const observation = generateProbabilisticObservation(dynamicBehavior);

    return observation;
  }
}