export enum LitigationStage {
  DRAFTING = 'DRAFTING',
  FILED = 'FILED',
  SCRUTINY = 'SCRUTINY',
  DEFECTS = 'DEFECTS',
  REGISTERED = 'REGISTERED',
  ADMISSION = 'ADMISSION',
  NOTICE = 'NOTICE',
  SERVICE = 'SERVICE',
  PLEADINGS = 'PLEADINGS',
  ISSUES = 'ISSUES',
  EVIDENCE = 'EVIDENCE',
  ARGUMENTS = 'ARGUMENTS',
  JUDGMENT = 'JUDGMENT',
  DECREE = 'DECREE',
  APPEAL = 'APPEAL',
  EXECUTION = 'EXECUTION',
  CLOSED = 'CLOSED',
}

export interface CaseTransition {
  from: LitigationStage;
  to: LitigationStage;
  timestamp: Date;
  reason?: string;
}

export interface CaseState {
  caseId: string;
  currentStage: LitigationStage;
  history: CaseTransition[];
}
