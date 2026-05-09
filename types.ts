/**
 * @file Defines the types for the Quantum-Enhanced Judicial Personality Simulation Engine.
 */

import { LitigationStage } from '@lib/litigation';
import type { FilingDefectType, ScrutinyObjection } from '@lib/registry-scrutiny';
import type { ArgumentEvaluationMetrics } from '@lib/argument-evaluation/types';

export enum DefectSeverity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

export type DocumentType = 'Plaint' | 'Written Statement' | 'Petition' | 'Affidavit' | 'Other';

export interface DetectedDefect {
  defectType: string;
  description: string;
  severity: DefectSeverity | 'Low' | 'Medium' | 'High' | 'Critical';
  recommendation: string;
  citation?: string;
}

export interface AIDefectAnalysisResult {
  defects: DetectedDefect[];
  proceduralConfidence: number;
  filingProbability: number;
  rawAIOutput: string;
}

export interface CorrectionAction {
  defectToAddress: FilingDefectType;
  actionTaken: string;
  correctionQuality: number;
}

export interface CorrectionPathway {
  pathwayId: string;
  actions: CorrectionAction[];
}

export interface FilingVersion {
  version: number;
  timestamp: Date;
  defectsFound: ScrutinyObjection[];
  correctionPathway?: CorrectionPathway;
}

export interface RefilingOutcome {
  pathway: CorrectionPathway;
  acceptanceProbability: number;
  predictedRemainingDefects: number;
  versionEntanglementScore: number;
}

export interface FilingEvolutionGraph {
  filingId: string;
  versions: FilingVersion[];
  predictedOutcomes: RefilingOutcome[];
}

/**
 * The different archetypes of judicial personalities that can be simulated.
 */
export enum JudicialPersonalityType {
  STRICT_PROCEDURAL = 'StrictProcedural',
  CONSTITUTIONAL_LIBERAL = 'ConstitutionalLiberal',
  EVIDENCE_FOCUSED = 'EvidenceFocused',
  TECHNICAL_COMMERCIAL = 'TechnicalCommercial',
  DELAY_INTOLERANT = 'DelayIntolerant',
}

/**
 * Defines the core behavioral traits of a judge. Each value is a probability or focus level from 0 to 1.
 */
export interface JudicialBehavior {
  proceduralFocus: number;
  constitutionalFocus: number;
  evidentiaryFocus: number;
  commercialFocus: number;
  patience: number;
  skepticism: number;
  delaySensitivity: number;
  interventionRate: number;
  ideologicalAlignment: number; // -1 (Liberal) to 1 (Conservative) based on empirical studies of ideological interruptions
  refereeTendency: number; // Likelihood to intervene to manage flow rather than attack, based on 2021 Supreme Court changes
}

export interface AdaptiveHearingBehavior {
  interventionLikelihood: number;
  patienceWindowSeconds: number;
  likelyTone: string;
  nextBestCounselMove: string;
}

export interface CourtroomInteractionGraph {
  nodes: Array<{
    id: string;
    actor: 'counsel' | 'bench' | 'procedure' | 'record';
    label: string;
    activation: number;
  }>;
  edges: Array<{
    from: string;
    to: string;
    weight: number;
    entanglement: 'clarifies' | 'destabilizes' | 'challenges';
  }>;
  entanglementScore: number;
}

export interface HearingOutcomePrediction {
  outcome:
    | 'argument_advances'
    | 'bench_demands_authority'
    | 'bench_tests_record'
    | 'procedural_detour'
    | 'time_compressed'
    | 'orders_reserved';
  probability: number;
  rationale: string;
}

export enum ServiceOutcomeState {
  SERVED = 'Served',
  SUBSTITUTED_SERVICE = 'SubstitutedService',
  REFUSED = 'Refused',
  AVOIDING_SERVICE = 'AvoidingService',
  NOT_FOUND = 'NotFound',
  PENDING = 'Pending',
}

export interface ServiceAttempt {
  attemptId: string;
  partyId: string;
  method: string;
  address: string;
  attemptDate: Date;
  outcome: ServiceOutcomeState;
  report: string;
  serviceEntropy: number;
}

export interface PredictedStrategyOutcome {
  strategy: {
    strategyId: string;
    description: string;
  };
  successProbability: number;
  estimatedCost: number;
  entangledConsequences: string[];
}

export interface ServiceDeliveryGraph {
  caseId: string;
  partyId: string;
  attempts: ServiceAttempt[];
  predictedOutcomes: PredictedStrategyOutcome[];
  finalStatus: ServiceOutcomeState;
}

export interface JudicialReasoningState {
  mode:
    | 'ProceduralGatekeeping'
    | 'RightsCalibration'
    | 'EvidenceTesting'
    | 'CommercialRiskMapping'
    | 'DocketControl'
    | 'BalancedDeliberation';
  coherence: number;
  entropy: number;
  dominantSignals: string[];
  stateVector: Record<JudicialObservationType, number>;
}

/**
 * Represents the current state of the courtroom interaction, used as input for the simulation.
 */
export interface CourtroomInteractionState {
  litigationStage: LitigationStage;
  argumentQuality: number; // A score (0-1) of the lawyer's last argument.
  timeElapsedSeconds: number;
  proceduralEntropy: number; // Uncertainty of the case's procedural state.
  objectionDensity?: number;
  judgeQuestionPressure?: number;
  constitutionalSalience?: number;
  precedentComplexity?: number;
  evidenceConflict?: number;
  commercialComplexity?: number;
  counselResponsiveness?: number;
  argumentMetrics?: ArgumentEvaluationMetrics;
}

/**
 * The output of the reasoning engine for a single interaction.
 */
export type JudicialObservationType =
  | 'ProceduralQuestion'
  | 'ConstitutionalProbe'
  | 'FactualClarification'
  | 'CommercialClarification'
  | 'TimelineControl'
  | 'ExpressionOfImpatience'
  | 'Affirmation';

export type ObjectionType =
  | 'RelevanceObjection'
  | 'MaintainabilityObjection'
  | 'JurisdictionObjection'
  | 'FactualInsufficiencyObjection'
  | 'EvidentiaryChallenge';

export type ProceduralTendency = {
  tendency: string;
  probability: number;
  trigger: string;
};

export interface ProceduralEntropyAnalysis {
  suppliedEntropy: number;
  computedEntropy: number;
  blendedEntropy: number;
  volatility: number;
}

export interface JudicialObservation {
  observationType: JudicialObservationType;
  text: string; // The generated oral observation.
  behavioralState: JudicialBehavior; // The dynamic behavior that led to this observation.
  reasoningState?: JudicialReasoningState;
  courtroomInteractionGraph?: CourtroomInteractionGraph;
  proceduralEntropyAnalysis?: ProceduralEntropyAnalysis;
  oralObservations?: string[];
  proceduralTendencies?: ProceduralTendency[];
  adaptiveHearingBehavior?: AdaptiveHearingBehavior;
  hearingPredictions?: HearingOutcomePrediction[];
}
