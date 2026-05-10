import { v4 as uuidv4 } from 'uuid';
import type { AnyCourtroomEvent, CourtSessionState } from './courtroomStateTypes';
import { CourtroomEventBus } from './courtroomEventBus';
import type { IStatePersistenceAdapter } from './persistence';
import { ProceduralIntegrityEngine } from './proceduralIntegrityEngine';
import { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

/**
 * Orchestrates the entire courtroom state via an event-sourcing model.
 * It is the single authority for creating, validating, and persisting events.
 */
export class CourtroomStateEngine {
  private eventLog: AnyCourtroomEvent[] = [];
  private currentState: CourtSessionState;

  constructor(
    public readonly hearingId: string,
    private eventBus: CourtroomEventBus,
    private persistence: IStatePersistenceAdapter,
    private integrityEngine: ProceduralIntegrityEngine,
  ) {
    this.currentState = this.getInitialState();
  }

  /**
   * Initializes the engine by loading historical events and replaying them
   * to reconstruct the current state.
   */
  public async initialize(): Promise<void> {
    this.eventLog = await this.persistence.loadEvents(this.hearingId);
    this.currentState = this.reduceEventsToState(this.eventLog);
    console.log(`[StateEngine] Initialized hearing '${this.hearingId}' with ${this.eventLog.length} events.`);
  }

  /**
   * The primary method for changing the state of the courtroom.
   * It validates, publishes, and persists an event.
   * @param type The type of the event.
   * @param payload The data associated with the event.
   */
  public async publishEvent<T extends AnyCourtroomEvent['type']>(
    type: T,
    payload: Extract<AnyCourtroomEvent, { type: T }>['payload'],
  ): Promise<AnyCourtroomEvent> {
    const event = {
      eventId: uuidv4(),
      timestamp: new Date(),
      type,
      payload,
    } as AnyCourtroomEvent;

    // 1. Validate the event against procedural rules
    const validation = this.integrityEngine.validateEvent(event, this.currentState);
    if (!validation.isValid) {
      throw new Error(`Procedural integrity violation: ${validation.reason}`);
    }

    // 2. Persist the event
    await this.persistence.saveEvent(this.hearingId, event);
    this.eventLog.push(event);

    // 3. Update the current state "read model"
    this.currentState = this.reduceEventsToState(this.eventLog);

    // 4. Publish to the event bus for other systems to react
    await this.eventBus.publish(event);

    console.log(`[StateEngine] Published event '${type}' for hearing '${this.hearingId}'.`);
    return event;
  }

  /**
   * Gets the latest calculated state of the courtroom.
   */
  public getState(): CourtSessionState {
    return this.currentState;
  }

  /**
   * The "reducer" function that builds the state from the event log.
   * This is the core of the event-sourcing and replay system.
   * @param events The log of events to process.
   */
  private reduceEventsToState(events: AnyCourtroomEvent[]): CourtSessionState {
    return events.reduce((state, event) => {
      // This is where the logic for applying each event to the state would go.
      // For example:
      if (event.type === 'STAGE_TRANSITIONED') {
        return { ...state, currentStage: event.payload.to, stageHistory: [...state.stageHistory, event.payload.to] };
      }
      if (event.type === 'ARGUMENT_SUBMITTED') {
        return { ...state, transcript: [...state.transcript, event.payload] };
      }
      // ... handle all other event types
      return state;
    }, this.getInitialState());
  }

  private getInitialState(): CourtSessionState {
    // Return the default starting state for a new hearing
    return {
      hearingId: this.hearingId,
      currentStage: HearingStage.OPENING,
      stageHistory: [HearingStage.OPENING],
      transcript: [],
      objections: [],
      evidenceRegistry: {},
      witnesses: {},
      judicialObservations: [],
      advocatePerformance: { clarity: 0.5, confidence: 0.5 },
      deliberationStatus: 'PENDING',
      participants: [],
    };
  }
}