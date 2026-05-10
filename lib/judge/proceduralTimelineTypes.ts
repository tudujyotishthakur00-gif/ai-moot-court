/**
 * Defines the granular stages within a courtroom hearing.
 * This is a more detailed view compared to the high-level LitigationStage.
 */
export enum HearingStage {
  OPENING = 'OPENING',
  FRAMING_ISSUES = 'FRAMING_ISSUES',
  PETITIONER_ARGUMENTS = 'PETITIONER_ARGUMENTS',
  RESPONDENT_ARGUMENTS = 'RESPONDENT_ARGUMENTS',
  WITNESS_EXAMINATION = 'WITNESS_EXAMINATION', // Examination-in-chief
  CROSS_EXAMINATION = 'CROSS_EXAMINATION',
  REBUTTAL = 'REBUTTAL',
  FINAL_SUBMISSIONS = 'FINAL_SUBMISSIONS',
  JUDGMENT_RESERVED = 'JUDGMENT_RESERVED',
  JUDGMENT_DELIVERED = 'JUDGMENT_DELIVERED',
}

/**
 * Represents a single, timestamped event in the procedural history of a hearing.
 */
export interface ProceduralEvent {
  stage: HearingStage;
  timestamp: Date;
  metadata?: Record<string, any>;
}