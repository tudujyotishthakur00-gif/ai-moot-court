import { BEHAVIORAL_PROBABILITY_MATRIX } from './behaviorMatrix';
import {
  calculateDynamicBehavior,
  generateProbabilisticObservation,
  generateProceduralTendencies,
  predictAdaptiveHearingBehavior,
  predictHearingOutcomes,
} from './engine';
import {
  AdaptiveHearingBehavior,
  CourtroomInteractionState,
  HearingOutcomePrediction,
  JudicialBehavior,
  JudicialObservation,
  JudicialPersonalityType,
  ProceduralTendency,
} from './types';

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

  public getObservation(interactionState: CourtroomInteractionState): JudicialObservation {
    const dynamicBehavior = calculateDynamicBehavior(this.baseBehavior, interactionState);
    return generateProbabilisticObservation(dynamicBehavior, interactionState);
  }

  public getProceduralTendencies(interactionState: CourtroomInteractionState): ProceduralTendency[] {
    const dynamicBehavior = calculateDynamicBehavior(this.baseBehavior, interactionState);
    return generateProceduralTendencies(dynamicBehavior, interactionState);
  }

  public getAdaptiveHearingBehavior(interactionState: CourtroomInteractionState): AdaptiveHearingBehavior {
    const dynamicBehavior = calculateDynamicBehavior(this.baseBehavior, interactionState);
    return predictAdaptiveHearingBehavior(dynamicBehavior, interactionState);
  }

  public predictHearingOutcomes(interactionState: CourtroomInteractionState): HearingOutcomePrediction[] {
    const dynamicBehavior = calculateDynamicBehavior(this.baseBehavior, interactionState);
    return predictHearingOutcomes(dynamicBehavior, interactionState);
  }
}
