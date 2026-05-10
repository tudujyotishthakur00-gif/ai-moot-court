import { LitigationStage } from './types';

/**
 * The single source of truth defining the valid procedural flow of a case.
 * This map dictates which stages can be transitioned to from any given stage.
 */
export const VALID_TRANSITIONS = new Map<LitigationStage, LitigationStage[]>([
  [LitigationStage.DRAFTING, [LitigationStage.FILED]],
  [LitigationStage.FILED, [LitigationStage.SCRUTINY]],
  [LitigationStage.SCRUTINY, [LitigationStage.REGISTERED, LitigationStage.DEFECTS]],
  [LitigationStage.DEFECTS, [LitigationStage.SCRUTINY]],
  [LitigationStage.REGISTERED, [LitigationStage.ADMISSION, LitigationStage.INTERIM_RELIEF]], // Added INTERIM_RELIEF for urgent mentioning
  [LitigationStage.ADMISSION, [LitigationStage.NOTICE, LitigationStage.CLOSED]],
  [LitigationStage.NOTICE, [LitigationStage.SERVICE]],
  [LitigationStage.SERVICE, [LitigationStage.PLEADINGS]],
  [LitigationStage.PLEADINGS, [LitigationStage.INTERIM_RELIEF, LitigationStage.ISSUES]],
  [LitigationStage.INTERIM_RELIEF, [LitigationStage.ISSUES]],
  [LitigationStage.ISSUES, [LitigationStage.EVIDENCE]],
  [LitigationStage.EVIDENCE, [LitigationStage.ARGUMENTS]],
  [LitigationStage.ARGUMENTS, [LitigationStage.JUDGMENT]],
  [LitigationStage.JUDGMENT, [LitigationStage.DECREE, LitigationStage.APPEAL]],
  [LitigationStage.DECREE, [LitigationStage.EXECUTION]],
  [LitigationStage.APPEAL, [LitigationStage.CLOSED]],
  [LitigationStage.EXECUTION, [LitigationStage.CLOSED]],
]);