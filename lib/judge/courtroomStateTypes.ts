import type { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';
import type { JudicialObservation } from '@lib/judicial-personality/types';
import type { Exhibit, AdmissibilityStatus } from '@lib/evidence/evidenceTypes';
import type { Witness, DynamicWitnessState } from '@lib/witness/witnessTypes';
import type { Contradiction } from '@lib/contradiction/contradictionTypes';
import type { Judgment } from '@lib/judgment';

/**
 * A generic, timestamped event for the courtroom log. This is the fundamental
 * unit for the event-sourcing pattern.
 */
export interface CourtroomEvent<T extends string, P> {
  eventId: string;
  timestamp: Date;
  type: T;
  payload: P;
}

// --- Event Payloads ---

export interface ArgumentSubmittedPayload {
  speaker: 'advocate' | 'judge';
  text: string;
}

export interface ObjectionRaisedPayload {
  exhibitId?: string;
  objectionType: string;
  justification: string;
}

export interface ObjectionRuledPayload {
  objectionEventId: string; // The ID of the ObjectionRaised event
  isSustained: boolean;
  reasoning: string;
}

export interface EvidenceSubmittedPayload {
  exhibitData: Omit<Exhibit, 'exhibitId' | 'exhibitNumber' | 'filingTimestamp' | 'admissibilityStatus' | 'judicialNotes'>;
}

export interface EvidenceAdmittedPayload {
  exhibitId: string;
  reason?: string;
}

export interface EvidenceRejectedPayload {
  exhibitId: string;
  reason: string;
}

export interface WitnessCalledPayload {
  witnessId: string;
  witnessName: string;
}

export interface WitnessTestimonyRecordedPayload {
  witnessId: string;
  witnessName: string;
  examinationType: 'EXAMINATION_IN_CHIEF' | 'CROSS_EXAMINATION' | 'RE_EXAMINATION';
  testimony: string;
}

export interface StageTransitionPayload {
  from: HearingStage;
  to: HearingStage;
}

// --- Union Type for All Courtroom Events ---

export type AnyCourtroomEvent =
  | CourtroomEvent<'HEARING_STARTED', { hearingId: string; title: string }>
  | CourtroomEvent<'STAGE_TRANSITIONED', StageTransitionPayload>
  | CourtroomEvent<'ARGUMENT_SUBMITTED', ArgumentSubmittedPayload>
  | CourtroomEvent<'JUDGE_INTERRUPTED', { reason: string }>
  | CourtroomEvent<'JUDICIAL_OBSERVATION_MADE', JudicialObservation>
  | CourtroomEvent<'OBJECTION_RAISED', ObjectionRaisedPayload>
  | CourtroomEvent<'OBJECTION_RULED', ObjectionRuledPayload>
  | CourtroomEvent<'EVIDENCE_SUBMITTED', EvidenceSubmittedPayload>
  | CourtroomEvent<'EVIDENCE_ADMITTED', EvidenceAdmittedPayload>
  | CourtroomEvent<'EVIDENCE_REJECTED', EvidenceRejectedPayload>
  | CourtroomEvent<'WITNESS_CALLED', WitnessCalledPayload>
  | CourtroomEvent<'WITNESS_TESTIMONY_RECORDED', WitnessTestimonyRecordedPayload>
  | CourtroomEvent<'CONTRADICTION_DETECTED', Contradiction>
  | CourtroomEvent<'DELIBERATION_STARTED', {}>
  | CourtroomEvent<'JUDGMENT_PRONOUNCED', { judgment: Judgment }>
  | CourtroomEvent<'HEARING_CONCLUDED', {}>;

/**
 * The complete, unified state of a courtroom session at any point in time.
 * This is a "read model" derived by reducing all events in the event log.
 * It is the single source of truth for the UI and other systems.
 */
export interface CourtSessionState {
  hearingId: string;
  currentStage: HearingStage;
  stageHistory: HearingStage[];
  transcript: ArgumentSubmittedPayload[];
  objections: (ObjectionRaisedPayload & { ruling?: ObjectionRuledPayload })[];
  evidenceRegistry: Record<string, Exhibit>;
  witnesses: Record<string, Witness>;
  activeWitnessId?: string;
  judicialObservations: JudicialObservation[];
  advocatePerformance: {
    clarity: number;
    confidence: number;
  };
  deliberationStatus: 'PENDING' | 'IN_PROGRESS' | 'CONCLUDED';
  judgment?: Judgment;
  // For future multiplayer use
  participants: { userId: string; role: 'advocate' | 'judge' | 'spectator' }[];
}