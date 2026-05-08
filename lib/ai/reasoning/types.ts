export type LegalIssueCategory =
  | 'PRIVACY'
  | 'SURVEILLANCE'
  | 'FREE_SPEECH'
  | 'DUE_PROCESS'
  | 'NATIONAL_SECURITY'
  | 'DIGNITY'
  | 'LIBERTY'
  | 'EQUALITY'
  | 'CLASSIFICATION'
  | 'ARBITRARINESS'
  | 'FREE_MOVEMENT'
  | 'ASSOCIATION'
  | 'OCCUPATION'
  | 'PRESS_FREEDOM';

export interface ConstitutionalIssue {
  title: string;
  description: string;
  categories: LegalIssueCategory[];
  facts: string;
  petitionerPosition: string;
  statePosition: string;
  transcriptContext: string;
}

export interface JudicialReasoningBlock {
  heading: string;
  observation: string;
  detail: string;
  questions: string[];
}

export interface ConstitutionalBalancingTest {
  aim: string;
  means: string;
  rightsImpact: string;
  proportionalityAssessment: string;
  recommendation: string;
}

export interface ProportionalityAnalysis {
  legitimateAim: JudicialReasoningBlock;
  rationalNexus: JudicialReasoningBlock;
  necessity: JudicialReasoningBlock;
  balancing: JudicialReasoningBlock;
  conclusion: string;
}

export interface Article14Analysis {
  equalityImpact: JudicialReasoningBlock;
  reasonableClassification: JudicialReasoningBlock;
  intelligibleDifferentia: JudicialReasoningBlock;
  rationalRelation: JudicialReasoningBlock;
  manifestArbitrariness: JudicialReasoningBlock;
  discriminatoryEffect: JudicialReasoningBlock;
  conclusion: string;
}

export interface Article19Analysis {
  speechRestriction: JudicialReasoningBlock;
  chillingEffect: JudicialReasoningBlock;
  publicOrderJustification: JudicialReasoningBlock;
  leastRestrictiveMeans: JudicialReasoningBlock;
  freedomImpact: JudicialReasoningBlock;
  restrictionReasonableness: JudicialReasoningBlock;
  conclusion: string;
}

export interface Article21Analysis {
  privacyImpact: JudicialReasoningBlock;
  dignityImpact: JudicialReasoningBlock;
  libertyRestriction: JudicialReasoningBlock;
  proceduralFairness: JudicialReasoningBlock;
  informationalSelfDetermination: JudicialReasoningBlock;
  conclusion: string;
}

export interface DueProcessAnalysis {
  fairProcedure: JudicialReasoningBlock;
  arbitrariness: JudicialReasoningBlock;
  safeguards: JudicialReasoningBlock;
  oversight: JudicialReasoningBlock;
  stateOverreach: JudicialReasoningBlock;
  conclusion: string;
}

export interface ConstitutionalAnalysisOutput {
  facts: string;
  issues: string[];
  tensions: string[];
  proportionality: ProportionalityAnalysis;
  article14: Article14Analysis;
  article19: Article19Analysis;
  article21: Article21Analysis;
  dueProcess: DueProcessAnalysis;
  observations: string[];
}
