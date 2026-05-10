import {
  type HearingState,
  type AnyHearingEvent,
  type ArgumentPayload,
  type ObjectionPayload,
  type ConcessionPayload,
  type ContradictionPayload,
  type EvidenceDecisionPayload,
  type WitnessTestimonyPayload,
} from './hearingStateTypes';
import { LitigationStage, type CaseState } from '@lib/litigation';
import type { JudicialObservation } from '@lib/judicial-personality/types';
import { stateCache } from '../../stateCache';
import { v4 as uuidv4 } from 'uuid';

/**
 * Reduces a log of events into a single, comprehensive HearingState object.
 * This is a pure function that derives the current state from the history,
 * ensuring immutable state updates.
 * @param hearingId The ID of the hearing.
 * @param events The log of all events that have occurred.
 * @returns The calculated HearingState.
 */
function reduceEventsToState(hearingId: string, events: AnyHearingEvent[]): HearingState {
  const initialState: HearingState = {
    hearingId,
    currentStage: LitigationStage.DRAFTING,
    stageTransitionHistory: [],
    argumentsHistory: [],
    objectionsHistory: [],
    judicialReactions: [],
    advocateConcessions: [],
    contradictionRecords: [],
    evidenceLog: [],
    witnessTestimonyLogs: [],
  };

  return events.reduce((state, event) => {
    switch (event.type) {
      case 'STAGE_TRANSITION':
        return {
          ...state,
          currentStage: event.payload.stage,
          stageTransitionHistory: [...state.stageTransitionHistory, event.payload],
        };
      case 'ARGUMENT_MADE':
        return { ...state, argumentsHistory: [...state.argumentsHistory, event.payload] };
      case 'OBJECTION_RAISED':
        return { ...state, objectionsHistory: [...state.objectionsHistory, event.payload] };
      case 'JUDICIAL_REACTION':
        return { ...state, judicialReactions: [...state.judicialReactions, event.payload] };
      case 'CONCESSION_MADE':
        return { ...state, advocateConcessions: [...state.advocateConcessions, event.payload] };
      case 'CONTRADICTION_NOTED':
        return { ...state, contradictionRecords: [...state.contradictionRecords, event.payload] };
      case 'EVIDENCE_DECISION':
        return { ...state, evidenceLog: [...state.evidenceLog, event.payload] };
      case 'WITNESS_TESTIMONY':
        return { ...state, witnessTestimonyLogs: [...state.witnessTestimonyLogs, event.payload] };
      default:
        return state;
    }
  }, initialState);
}

/**
 * Manages the state of a single hearing through an event-sourced approach.
 * It stores a log of events and can derive the current state at any time.
 * This architecture is ideal for future features like multiplayer synchronization.
 */
export class HearingStateManager {
  private eventLog: AnyHearingEvent[] = [];
  public readonly hearingId: string;

  private constructor(hearingId: string, eventLog: AnyHearingEvent[] = []) {
    this.hearingId = hearingId;
    this.eventLog = eventLog;
  }

  /**
   * Retrieves or creates a HearingStateManager for a given hearing ID.
   * Handles persistence by interacting with a cache layer.
   * @param hearingId The unique identifier for the hearing.
   * @returns A promise that resolves to a HearingStateManager instance.
   */
  public static async getManager(hearingId: string): Promise<HearingStateManager> {
    // In a real app, this would be an async DB call.
    // For now, we use the synchronous in-memory stateCache.
    const eventLog = stateCache.getHearingEvents(hearingId) ?? [];
    console.log(`[HearingState] Loaded ${eventLog.length} events for hearing '${hearingId}'.`);
    return new HearingStateManager(hearingId, eventLog);
  }

  /**
   * Appends a new event to the hearing's log and persists the change.
   * This is the primary method for updating the hearing state.
   * @param type The type of the event.
   * @param payload The data associated with the event.
   */
  private async appendEvent<T extends AnyHearingEvent['type']>(
    type: T,
    payload: Extract<AnyHearingEvent, { type: T }>['payload'],
  ): Promise<AnyHearingEvent> {
    const event: AnyHearingEvent = {
      eventId: uuidv4(),
      timestamp: new Date(),
      type,
      payload,
    } as AnyHearingEvent;

    this.eventLog.push(event);
    // Persist the entire event log to the cache.
    stateCache.setHearingEvents(this.hearingId, this.eventLog);
    console.log(`[HearingState] Appended event '${type}' for hearing '${this.hearingId}'.`);
    return event;
  }

  /**
   * Retrieves the full, calculated state of the hearing by reducing the event log.
   * @returns The current HearingState.
   */
  public getHearingState(): HearingState {
    return reduceEventsToState(this.hearingId, this.eventLog);
  }

  /**
   * Retrieves the raw, immutable log of events.
   * @returns A readonly array of all hearing events.
   */
  public getEventLog(): readonly AnyHearingEvent[] {
    return this.eventLog;
  }

  // --- Public methods for recording specific procedural events ---

  public async recordStageTransition(payload: CaseState): Promise<AnyHearingEvent> {
    return this.appendEvent('STAGE_TRANSITION', payload);
  }

  public async recordArgument(payload: ArgumentPayload): Promise<AnyHearingEvent> {
    return this.appendEvent('ARGUMENT_MADE', payload);
  }

  public async recordObjection(payload: ObjectionPayload): Promise<AnyHearingEvent> {
    return this.appendEvent('OBJECTION_RAISED', payload);
  }

  public async recordJudicialReaction(payload: JudicialObservation): Promise<AnyHearingEvent> {
    return this.appendEvent('JUDICIAL_REACTION', payload);
  }

  public async recordConcession(payload: ConcessionPayload): Promise<AnyHearingEvent> {
    return this.appendEvent('CONCESSION_MADE', payload);
  }

  public async recordContradiction(payload: ContradictionPayload): Promise<AnyHearingEvent> {
    return this.appendEvent('CONTRADICTION_NOTED', payload);
  }

  public async recordEvidenceDecision(payload: EvidenceDecisionPayload): Promise<AnyHearingEvent> {
    return this.appendEvent('EVIDENCE_DECISION', payload);
  }

  public async recordWitnessTestimony(payload: WitnessTestimonyPayload): Promise<AnyHearingEvent> {
    return this.appendEvent('WITNESS_TESTIMONY', payload);
  }
}