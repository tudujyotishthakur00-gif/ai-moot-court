import type { CaseState, LitigationStage } from '@lib/litigation';
import type { JudicialObservation } from '@lib/judicial-personality/types';

/**
 * A generic, timestamped event for the hearing log. This is the fundamental unit
 * for the event-sourcing pattern, ensuring a complete and replayable history.
 */
export interface HearingEvent<T extends string, P> {
  eventId: string; // Unique ID for the event
  timestamp: Date;
  type: T;
  payload: P;
}

// --- Specific Event Payloads ---

export interface ArgumentPayload {
  speaker: 'advocate' | 'judge';
  text: string;
}

export interface ObjectionPayload {
  objectionType: string; // e.g., 'Hearsay', 'Leading Question'
  justification: string;
  isSustained: boolean | null; // null if not yet ruled upon
}

export interface ConcessionPayload {
  concededPoint: string;
}

export interface ContradictionPayload {
  previousStatement: string;
  currentStatement: string;
  explanation: string;
}

export interface EvidenceDecisionPayload {
  evidenceId: string;
  description: string;
  status: 'admitted' | 'rejected';
  reason?: string;
}

export interface WitnessTestimonyPayload {
  witnessName: string;
  examinationType: 'EXAMINATION_IN_CHIEF' | 'CROSS_EXAMINATION' | 'RE_EXAMINATION';
  testimony: string;
}

// --- Union Type for All Events ---

export type AnyHearingEvent =
  | HearingEvent<'ARGUMENT_MADE', ArgumentPayload>
  | HearingEvent<'OBJECTION_RAISED', ObjectionPayload>
  | HearingEvent<'JUDICIAL_REACTION', JudicialObservation>
  | HearingEvent<'CONCESSION_MADE', ConcessionPayload>
  | HearingEvent<'CONTRADICTION_NOTED', ContradictionPayload>
  | HearingEvent<'EVIDENCE_DECISION', EvidenceDecisionPayload>
  | HearingEvent<'WITNESS_TESTIMONY', WitnessTestimonyPayload>
  | HearingEvent<'STAGE_TRANSITION', CaseState>;

/**
 * The complete, serializable state of a hearing at any given point.
 * This is a "read model" derived by reducing all events in the event log.
 */
export interface HearingState {
  hearingId: string;
  currentStage: LitigationStage;
  stageTransitionHistory: CaseState[];
  argumentsHistory: ArgumentPayload[];
  objectionsHistory: ObjectionPayload[];
  judicialReactions: JudicialObservation[];
  advocateConcessions: ConcessionPayload[];
  contradictionRecords: ContradictionPayload[];
  evidenceLog: EvidenceDecisionPayload[];
  witnessTestimonyLogs: WitnessTestimonyPayload[];
}