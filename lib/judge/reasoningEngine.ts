import { 
  JudicialPersonalityType, 
  JudicialReasoningState, 
  JudicialObservationType,
  CourtroomInteractionState 
} from '@/workspaces/ai-moot-court/types';
import { LitigationStage } from '@/workspaces/ai-moot-court/lib/litigation/types';

/**
 * JudicialReasoningEngine
 * Implements Phase 3A: Real-Time Judicial Cognition.
 * Decides the "Mode of Thought" before the LLM generates the "Oral Observation".
 */
export class JudicialReasoningEngine {
  /**
   * Analyzes the courtroom state and judge personality to determine the reasoning mode.
   */
  public static calculateReasoningState(
    personality: JudicialPersonalityType,
    interaction: CourtroomInteractionState
  ): JudicialReasoningState {
    const { litigationStage, argumentQuality, constitutionalSalience = 0 } = interaction;
    
    let mode: JudicialReasoningState['mode'] = 'BalancedDeliberation';
    const dominantSignals: string[] = [];

    // Stage-based mode logic
    if (litigationStage === LitigationStage.SCRUTINY || litigationStage === LitigationStage.ADMISSION) {
      mode = 'ProceduralGatekeeping';
      dominantSignals.push('Procedural Rigor');
    } else if (constitutionalSalience > 0.7) {
      mode = 'RightsCalibration';
      dominantSignals.push('Constitutional Priority');
    } else if (argumentQuality < 0.4) {
      mode = 'EvidenceTesting';
      dominantSignals.push('Logical Insufficiency');
    }

    // Personality-based overrides
    if (personality === JudicialPersonalityType.DELAY_INTOLERANT && interaction.timeElapsedSeconds > 300) {
      mode = 'DocketControl';
      dominantSignals.push('Time Pressure');
    }

    return {
      mode,
      coherence: this.calculateCoherence(interaction),
      entropy: interaction.proceduralEntropy,
      dominantSignals,
      stateVector: this.generateStateVector(mode, personality)
    };
  }

  /**
   * Calculates how "focused" or "coherent" the judge's reasoning is.
   */
  private static calculateCoherence(interaction: CourtroomInteractionState): number {
    // Higher argument quality and lower entropy leads to higher coherence
    const base = (interaction.argumentQuality + (1 - interaction.proceduralEntropy)) / 2;
    return Math.min(Math.max(base, 0.1), 1.0);
  }

  /**
   * Generates probabilities for different types of judicial observations.
   */
  private static generateStateVector(
    mode: JudicialReasoningState['mode'],
    personality: JudicialPersonalityType
  ): Record<JudicialObservationType, number> {
    const vector: Record<JudicialObservationType, number> = {
      ProceduralQuestion: 0.1,
      ConstitutionalProbe: 0.1,
      FactualClarification: 0.1,
      CommercialClarification: 0.1,
      TimelineControl: 0.1,
      ExpressionOfImpatience: 0.1,
      Affirmation: 0.1,
    };

    // Apply mode weights
    switch (mode) {
      case 'ProceduralGatekeeping':
        vector.ProceduralQuestion = 0.6;
        break;
      case 'RightsCalibration':
        vector.ConstitutionalProbe = 0.7;
        break;
      case 'EvidenceTesting':
        vector.FactualClarification = 0.6;
        break;
      case 'DocketControl':
        vector.TimelineControl = 0.5;
        vector.ExpressionOfImpatience = 0.3;
        break;
    }

    // Apply personality weights
    if (personality === JudicialPersonalityType.STRICT_PROCEDURAL) {
      vector.ProceduralQuestion += 0.2;
    }

    return vector;
  }

  /**
   * Selects an observation type based on the state vector probabilities.
   */
  public static selectObservationType(vector: Record<JudicialObservationType, number>): JudicialObservationType {
    const types = Object.keys(vector) as JudicialObservationType[];
    const total = Object.values(vector).reduce((a, b) => a + b, 0);
    let random = Math.random() * total;
    return types.find(t => (random -= vector[t]) <= 0) || 'FactualClarification';
  }
}