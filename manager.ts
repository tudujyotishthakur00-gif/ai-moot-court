/**
 * @file Implements the JudicialPersonalityManager class.
 */

import { BEHAVIORAL_PROBABILITY_MATRIX } from './behaviorMatrix';
import { calculateDynamicBehavior, generateProbabilisticObservation } from './engine';
import { CourtroomInteractionState, JudicialBehavior, JudicialObservation, JudicialPersonalityType } from './types';

/**
 * Manages the simulation for a single judge's personality.
 */
export class JudicialPersonalityManager {
  private personalityType: JudicialPersonalityType;
  private baseBehavior: JudicialBehavior;

  constructor(personalityType: JudicialPersonalityType) {
    this.personalityType = personalityType;
    this.baseBehavior = BEHAVIORAL_PROBABILITY_MATRIX[personalityType];
    if (!this.baseBehavior) {
      throw new Error(`Invalid judicial personality type: ${personalityType}`);
    }
  }

  /**
   * Generates a context-aware judicial observation based on the current state of the hearing.
   * @param interactionState The current state of the courtroom interaction.
   * @returns A JudicialObservation object.
   */
  public getObservation(interactionState: CourtroomInteractionState): JudicialObservation {
    // 1. Calculate the judge's dynamic behavior based on the interaction.
    const dynamicBehavior = calculateDynamicBehavior(this.baseBehavior, interactionState);

    // 2. Generate a probabilistic observation based on the dynamic behavior.
    const observation = generateProbabilisticObservation(dynamicBehavior);

    return observation;
  }
}
