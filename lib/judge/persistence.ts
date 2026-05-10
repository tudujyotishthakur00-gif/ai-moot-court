import type { AnyCourtroomEvent, CourtSessionState } from './courtroomStateTypes';

/**
 * Defines the contract for a persistence layer.
 * This allows swapping between in-memory, database, or file-based storage.
 */
export interface IStatePersistenceAdapter {
  /**
   * Loads all historical events for a given hearing.
   * @param hearingId The ID of the hearing.
   */
  loadEvents(hearingId: string): Promise<AnyCourtroomEvent[]>;

  /**
   * Appends a new event to the persistent log for a hearing.
   * @param hearingId The ID of the hearing.
   * @param event The event to save.
   */
  saveEvent(hearingId: string, event: AnyCourtroomEvent): Promise<void>;
}