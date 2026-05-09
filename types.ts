/**
 * @file Defines the types for the Quantum-Enhanced Judicial Personality Simulation Engine.
 */

import { LitigationStage } from '@lib/litigation';
import type { FilingDefectType, ScrutinyObjection } from '@lib/registry-scrutiny';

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
  patience: number;
  skepticism: number;
}

/**
 * Represents the current state of the courtroom interaction, used as input for the simulation.
 */
export interface CourtroomInteractionState {
  litigationStage: LitigationStage;
  argumentQuality: number; // A score (0-1) of the lawyer's last argument.
  timeElapsedSeconds: number;
  proceduralEntropy: number; // Uncertainty of the case's procedural state.
}

/**
 * The output of the reasoning engine for a single interaction.
 */
export interface JudicialObservation {
  observationType: 'ProceduralQuestion' | 'ConstitutionalProbe' | 'FactualClarification' | 'ExpressionOfImpatience' | 'Affirmation';
  text: string; // The generated oral observation.
  behavioralState: JudicialBehavior; // The dynamic behavior that led to this observation.
}
