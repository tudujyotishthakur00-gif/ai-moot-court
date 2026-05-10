/**
 * Defines the unique identifier for each type of judicial personality.
 */
export type JudicialPersonalityType = 'STRICT_PROCEDURAL' | 'CONSTITUTIONAL_LIBERAL' | 'DELAY_INTOLERANT';

/**
 * Represents the baseline behavioral traits of a judge.
 * Probabilities are from 0 (never) to 1 (always).
 */
export interface JudicialBehavior {
  proceduralFocus: number;
  constitutionalFocus: number;
  evidentiaryFocus: number;
  patience: number;
  skepticism: number;
}

/**
 * Represents the dynamic state of the courtroom interaction at a specific moment.
 */
export interface CourtroomInteractionState {
  litigationStage: 'ARGUMENTS' | 'EVIDENCE' | 'ISSUES' | 'INTERIM_RELIEF' | 'JUDGMENT';
  argumentQuality: number; // 0 (poor) to 1 (excellent)
  timeElapsedSeconds: number;
  proceduralEntropy: number; // 0 (orderly) to 1 (chaotic)
  // Phase 3C: Advocate Evolution
  advocateConfidence?: number;
  advocateFatigue?: number;
  advocateMomentum?: number;

  // Phase 3D: Evidence Stage Context
  currentWitnessName?: string;
  currentExaminationType?: 'EXAMINATION_IN_CHIEF' | 'CROSS_EXAMINATION' | 'RE_EXAMINATION';
}

/**
 * The type of observation or action the judge will take.
 */
export type JudicialObservationType =
  | 'ProceduralQuestion'
  | 'ConstitutionalProbe'
  | 'EvidentiaryChallenge'
  | 'SkepticalInterjection'
  | 'ExpressionOfImpatience'
  | 'FactualClarification';

/**
 * The output of the personality engine, representing the judge's decided-upon action.
 */
export interface JudicialObservation {
  observationType: JudicialObservationType;
  text: string; // A placeholder or instruction for the LLM
  behavioralState: JudicialBehavior; // The dynamic state that led to this observation
}

/**
 * The result of a permission check, including the probability.
 */
export interface PermissionResult {
  isAllowed: boolean;
  probability: number;
  reason: string;
}