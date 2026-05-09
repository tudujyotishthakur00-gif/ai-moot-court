import { LitigationStage } from '@lib/litigation';

export type AdmissionOutcome =
  | 'notice_issued'
  | 'dismissed'
  | 'stay_granted'
  | 'urgent_listing'
  | 'defect_flagged';

export type AdmissionFactor =
  | 'maintainability'
  | 'urgency'
  | 'primaFacieCase'
  | 'interimRelief'
  | 'proceduralDefects';

export type AdmissionBalancingMode =
  | 'procedural_screening'
  | 'rights_urgency'
  | 'interim_protection'
  | 'defect_control'
  | 'merits_filter';

export interface AdmissionHearingInput {
  caseId?: string;
  currentStage?: LitigationStage;
  maintainability: number;
  urgency: number;
  primaFacieCase: number;
  interimRelief: number;
  proceduralDefects: number;
  delayRisk?: number;
  publicInterest?: number;
  prejudiceToRespondent?: number;
  judicialStrictness?: number;
  docketPressure?: number;
  defectSeverity?: number;
  hearingMinutesElapsed?: number;
  citedAuthorities?: number;
  recordCompleteness?: number;
}

export interface DynamicProceduralWeights {
  maintainability: number;
  urgency: number;
  primaFacieCase: number;
  interimRelief: number;
  proceduralDefects: number;
}

export interface QuantumLegalBalance {
  mode: AdmissionBalancingMode;
  coherence: number;
  entropy: number;
  protectionAmplitude: number;
  dismissalAmplitude: number;
  defectAmplitude: number;
  dominantFactors: AdmissionFactor[];
}

export interface HearingBranchProbability {
  outcome: AdmissionOutcome;
  probability: number;
  nextStage: LitigationStage;
  rationale: string;
}

export interface ProceduralStateProjection {
  currentStage: LitigationStage;
  possibleNextStages: HearingBranchProbability[];
  proceduralEntropy: number;
  recommendedOutcome: AdmissionOutcome;
}

export interface AdmissionDecisionOutput {
  outcome: AdmissionOutcome;
  confidence: number;
  branches: HearingBranchProbability[];
  dynamicWeights: DynamicProceduralWeights;
  quantumBalance: QuantumLegalBalance;
  proceduralState: ProceduralStateProjection;
  judicialObservations: string[];
  flags: string[];
}
