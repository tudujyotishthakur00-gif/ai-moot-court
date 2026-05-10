import type { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

/**
 * Defines the source of a piece of information that can be contradicted.
 */
export interface ContradictionSource {
  sourceId: string; // e.g., eventId, exhibitId
  sourceType: 'Argument' | 'WitnessTestimony' | 'Evidence' | 'Precedent';
  content: string; // The actual text of the statement.
  author: string; // e.g., 'advocate', 'Witness: John Doe'
}

/**
 * Defines the severity of a detected contradiction.
 */
export enum ContradictionSeverity {
  LOW = 'LOW', // Minor inconsistency, unlikely to affect outcome.
  MEDIUM = 'MEDIUM', // Substantive inconsistency that may weaken an argument.
  HIGH = 'HIGH', // Direct contradiction on a key issue, highly damaging.
}

/**
 * Represents a detected contradiction between two sources.
 */
export interface Contradiction {
  contradictionId: string;
  hearingId: string;
  sourceA: ContradictionSource;
  sourceB: ContradictionSource;
  severity: ContradictionSeverity;
  severityScore: number; // A numeric score (0.0 - 1.0) for finer grain.
  legalImpact: string; // A textual explanation of the contradiction's importance.
  detectedAtStage: HearingStage;
  timestamp: Date;
}