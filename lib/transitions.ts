import { LitigationStage } from './types';

export const VALID_TRANSITIONS: Record<LitigationStage, LitigationStage[]> = {
  [LitigationStage.DRAFTING]: [LitigationStage.FILED],
  [LitigationStage.FILED]: [LitigationStage.SCRUTINY],
  [LitigationStage.SCRUTINY]: [LitigationStage.DEFECTS, LitigationStage.REGISTERED],
  [LitigationStage.DEFECTS]: [LitigationStage.SCRUTINY],
  [LitigationStage.REGISTERED]: [LitigationStage.ADMISSION],
  [LitigationStage.ADMISSION]: [LitigationStage.NOTICE],
  [LitigationStage.NOTICE]: [LitigationStage.SERVICE],
  [LitigationStage.SERVICE]: [LitigationStage.PLEADINGS],
  [LitigationStage.PLEADINGS]: [LitigationStage.ISSUES],
  [LitigationStage.ISSUES]: [LitigationStage.EVIDENCE],
  [LitigationStage.EVIDENCE]: [LitigationStage.ARGUMENTS],
  [LitigationStage.ARGUMENTS]: [LitigationStage.JUDGMENT],
  [LitigationStage.JUDGMENT]: [LitigationStage.DECREE, LitigationStage.APPEAL],
  [LitigationStage.DECREE]: [LitigationStage.EXECUTION, LitigationStage.CLOSED],
  [LitigationStage.APPEAL]: [LitigationStage.ARGUMENTS, LitigationStage.CLOSED],
  [LitigationStage.EXECUTION]: [LitigationStage.CLOSED],
  [LitigationStage.CLOSED]: [],
};
