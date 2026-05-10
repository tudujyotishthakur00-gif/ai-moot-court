/**
 * @file Defines types for the Judgment sub-workflow.
 */

export enum VerdictType {
  ALLOWED = 'ALLOWED', // e.g., Writ Petition is allowed.
  DISMISSED = 'DISMISSED', // e.g., The suit is dismissed.
  PARTIALLY_ALLOWED = 'PARTIALLY_ALLOWED',
}

export enum JudgmentStatus {
  PENDING = 'PENDING', // Arguments concluded, awaiting deliberation.
  DELIBERATION = 'DELIBERATION', // Judge is considering the issues.
  DRAFTING = 'DRAFTING', // Judgment is being written.
  PRONOUNCED = 'PRONOUNCED', // Final verdict delivered in open court.
}

export interface FinalVerdict {
  verdict: VerdictType;
  reasoning: string; // Summary of the legal reasoning.
  operativePart: string; // The final, binding order of the court.
}

export interface JudgmentState {
  caseId: string;
  status: JudgmentStatus;
  issuesForConsideration: string[]; // List of framed issues.
  argumentsSummary?: string; // Summary of arguments from both sides.
  draft?: string;
  finalVerdict?: FinalVerdict;
}