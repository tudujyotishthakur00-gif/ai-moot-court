import type { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

/**
 * Defines the intrinsic, unchanging traits of a witness.
 */
export interface WitnessPersona {
  baseCredibility: number; // 0.0 to 1.0
  consistency: number; // 0.0 to 1.0, likelihood of being consistent
  nervousnessFactor: number; // 0.0 to 1.0, how easily they get nervous
  biasIndicator: 'PETITIONER' | 'RESPONDENT' | 'NEUTRAL';
}

/**
 * Represents the witness's state as it changes during the hearing.
 */
export interface DynamicWitnessState {
  currentCredibilityScore: number;
  currentConsistencyScore: number;
  currentNervousness: number; // 0.0 to 1.0
}

/**
 * A single entry in a witness's testimony log.
 */
export interface TestimonyEntry {
  testimonyId: string;
  examinationType: 'EXAMINATION_IN_CHIEF' | 'CROSS_EXAMINATION' | 'RE_EXAMINATION';
  text: string;
  timestamp: Date;
}

/**
 * The complete representation of a witness in the simulation.
 */
export interface Witness {
  witnessId: string;
  hearingId: string;
  name: string;
  persona: WitnessPersona;
  dynamicState: DynamicWitnessState;
  testimonyLog: TestimonyEntry[];
  judicialWarnings: { reason: string; timestamp: Date }[];
}

/**
 * The serializable state managed by the WitnessEngine.
 */
export type WitnessEngineState = {
  witnesses: Record<string, Witness>;
};