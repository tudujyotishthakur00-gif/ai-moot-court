import { HearingStage } from './proceduralTimelineTypes';

/**
 * Defines the graph of valid procedural transitions between hearing stages.
 * This map is the single source of truth for courtroom flow control.
 * The key is the current stage, and the value is an array of valid next stages.
 */
export const VALID_HEARING_TRANSITIONS = new Map<HearingStage, HearingStage[]>([
  [HearingStage.OPENING, [HearingStage.FRAMING_ISSUES]],
  [HearingStage.FRAMING_ISSUES, [HearingStage.PETITIONER_ARGUMENTS]],
  [HearingStage.PETITIONER_ARGUMENTS, [HearingStage.RESPONDENT_ARGUMENTS]],
  [
    HearingStage.RESPONDENT_ARGUMENTS,
    [HearingStage.WITNESS_EXAMINATION, HearingStage.REBUTTAL, HearingStage.FINAL_SUBMISSIONS],
  ],
  [HearingStage.WITNESS_EXAMINATION, [HearingStage.CROSS_EXAMINATION]],
  [
    HearingStage.CROSS_EXAMINATION,
    // After cross-examination, can examine another witness, move to rebuttal, or go to final submissions.
    [HearingStage.WITNESS_EXAMINATION, HearingStage.REBUTTAL, HearingStage.FINAL_SUBMISSIONS],
  ],
  [HearingStage.REBUTTAL, [HearingStage.FINAL_SUBMISSIONS]],
  [HearingStage.FINAL_SUBMISSIONS, [HearingStage.JUDGMENT_RESERVED]],
  [HearingStage.JUDGMENT_RESERVED, [HearingStage.JUDGMENT_DELIVERED]],
  [HearingStage.JUDGMENT_DELIVERED, []], // Terminal stage
]);