import { v4 as uuidv4 } from 'uuid';
import { stateCache } from '../../stateCache';
import { type MemoryEntry, MemoryType } from './judicialMemoryTypes';

/**
 * Manages the collection of memories for a single hearing.
 * This allows the judicial AI to recall prior events, contradictions,
 * and other key developments to inform its questioning and rulings.
 */
export class JudicialMemoryStore {
  private memories: Map<string, MemoryEntry> = new Map();
  public readonly hearingId: string;

  private constructor(hearingId: string) {
    this.hearingId = hearingId;
  }

  /**
   * Asynchronously retrieves or creates a JudicialMemoryStore for a given hearing ID.
   * This factory method handles persistence by interacting with the state cache.
   * @param hearingId The unique identifier for the hearing.
   * @returns A promise that resolves to a JudicialMemoryStore instance.
   */
  public static async getStore(hearingId: string): Promise<JudicialMemoryStore> {
    const store = new JudicialMemoryStore(hearingId);
    const cachedMemories = stateCache.getJudicialMemories(hearingId);
    if (cachedMemories) {
      store.memories = new Map(cachedMemories.map(m => [m.memoryId, m]));
      console.log(`[MemoryStore] Loaded ${store.memories.size} memories for hearing '${hearingId}'.`);
    } else {
      console.log(`[MemoryStore] Creating new memory store for hearing '${hearingId}'.`);
    }
    return store;
  }

  /**
   * Adds a new memory to the store and persists the change.
   * @param type The category of the memory.
   * @param content A detailed description of the event being remembered.
   * @param relevance A score from 0.0 to 1.0 indicating the memory's importance.
   * @param relatedEventIds Optional IDs of hearing events that this memory relates to.
   * @returns The newly created MemoryEntry.
   */
  public addMemory(
    type: MemoryType,
    content: string,
    relevance: number,
    relatedEventIds?: string[]
  ): MemoryEntry {
    const newMemory: MemoryEntry = {
      memoryId: uuidv4(),
      hearingId: this.hearingId,
      timestamp: new Date(),
      type,
      content,
      relevance: Math.max(0, Math.min(1, relevance)), // Clamp relevance between 0 and 1
      relatedEventIds,
    };

    this.memories.set(newMemory.memoryId, newMemory);
    this.persist();
    console.log(`[MemoryStore] Added '${type}' memory for hearing '${this.hearingId}'.`);
    return newMemory;
  }

  /**
   * Retrieves memories, with options for filtering and sorting for contextual recall.
   * @param options Filtering and sorting options.
   * @returns An array of MemoryEntry objects that match the criteria.
   */
  public retrieveMemories(options: {
    types?: MemoryType[];
    minRelevance?: number;
    sortBy?: 'relevance' | 'timestamp';
    limit?: number;
  } = {}): MemoryEntry[] {
    let allMemories = Array.from(this.memories.values());

    // Filter by type (for contextual recall and indexing)
    if (options.types && options.types.length > 0) {
      allMemories = allMemories.filter(m => options.types!.includes(m.type));
    }

    // Filter by relevance (for prioritization)
    if (options.minRelevance) {
      allMemories = allMemories.filter(m => m.relevance >= options.minRelevance!);
    }

    // Sort
    if (options.sortBy === 'relevance') {
      allMemories.sort((a, b) => b.relevance - a.relevance); // Descending relevance
    } else {
      allMemories.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()); // Descending time (most recent first)
    }

    // Limit
    if (options.limit) {
      return allMemories.slice(0, options.limit);
    }

    return allMemories;
  }

  /**
   * Persists the current state of the memory store to the cache.
   */
  private persist(): void {
    stateCache.setJudicialMemories(this.hearingId, Array.from(this.memories.values()));
  }
}