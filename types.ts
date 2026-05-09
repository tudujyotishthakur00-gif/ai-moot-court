/**
 * @file Defines the types for the Quantum-Enhanced Refiling Workflow Engine.
 */

import { FilingDefectType, ScrutinyObjection } from '@lib/registry-scrutiny';

/**
 * Represents a specific action taken to correct a defect.
 */
export interface CorrectionAction {
  defectToAddress: FilingDefectType;
  actionTaken: string; // e.g., "Amended verification clause as per CPC Order VI, Rule 15."
  /** A score (0-1) indicating how well this action is predicted to solve the defect. */
  correctionQuality: number;
}

/**
 * Represents one possible path of corrections for a defective filing.
 */
export interface CorrectionPathway {
  pathwayId: string;
  actions: CorrectionAction[];
}

/**
 * Represents a single version of a filing in its evolution.
 */
export interface FilingVersion {
  version: number; // 1 for original, 2 for first refiling, etc.
  timestamp: Date;
  defectsFound: ScrutinyObjection[];
  correctionPathway?: CorrectionPathway; // The pathway taken to get to the *next* version.
}

/**
 * The predicted outcome of a specific refiling pathway.
 */
export interface RefilingOutcome {
  pathway: CorrectionPathway;
  /** The quantum-inspired probability of this refiling being accepted. */
  acceptanceProbability: number;
  /** The predicted number of remaining defects after this pathway is applied. */
  predictedRemainingDefects: number;
  /** A score representing the "entanglement" of this version with the original, indicating how much has changed. */
  versionEntanglementScore: number;
}

/**
 * Represents the full history and future predictions for a single filing.
 * This is the "Filing Evolution Graph".
 */
export interface FilingEvolutionGraph {
  filingId: string;
  versions: FilingVersion[];
  predictedOutcomes: RefilingOutcome[];
}