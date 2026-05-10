import { stateCache } from '../../stateCache';
import { type Contradiction } from './contradictionTypes';
import { JudicialMemoryStore } from '@lib/judge/judicialMemoryStore';
import { MemoryType } from '@lib/judge/judicialMemoryTypes';

/**
 * Manages the persistence and retrieval of detected contradictions for a hearing.
 * It also integrates with the JudicialMemoryStore to ensure the judge "remembers"
 * these contradictions.
 */
export class ContradictionStore {
  private contradictions: Map<string, Contradiction> = new Map();
  public readonly hearingId: string;

  private constructor(hearingId: string) {
    this.hearingId = hearingId;
  }

  /**
   * Asynchronously retrieves or creates a ContradictionStore for a given hearing ID.
   * @param hearingId The unique identifier for the hearing.
   * @returns A promise that resolves to a ContradictionStore instance.
   */
  public static async getStore(hearingId: string): Promise<ContradictionStore> {
    const store = new ContradictionStore(hearingId);
    const cachedContradictions = stateCache.getContradictions(hearingId);
    if (cachedContradictions) {
      store.contradictions = new Map(cachedContradictions.map(c => [c.contradictionId, c]));
      console.log(`[ContradictionStore] Loaded ${store.contradictions.size} contradictions for hearing '${hearingId}'.`);
    } else {
      console.log(`[ContradictionStore] Creating new store for hearing '${hearingId}'.`);
    }
    return store;
  }

  /**
   * Adds a new contradiction to the store, persists it, and logs it in judicial memory.
   * @param contradiction The contradiction object to add.
   */
  public async addContradiction(contradiction: Contradiction): Promise<void> {
    if (this.contradictions.has(contradiction.contradictionId)) {
      return; // Already exists
    }

    this.contradictions.set(contradiction.contradictionId, contradiction);
    this.persist();

    // Integration with Judicial Memory
    const memoryStore = await JudicialMemoryStore.getStore(this.hearingId);
    const memoryContent = `Detected a ${contradiction.severity.toLowerCase()} contradiction. Statement A: "${
      contradiction.sourceA.content
    }" vs. Statement B: "${contradiction.sourceB.content}". Legal Impact: ${contradiction.legalImpact}`;

    memoryStore.addMemory(
      MemoryType.CONTRADICTION,
      memoryContent,
      contradiction.severityScore,
      [contradiction.sourceA.sourceId, contradiction.sourceB.sourceId],
    );

    console.log(`[ContradictionStore] Added and logged contradiction '${contradiction.contradictionId}' to memory.`);
  }

  /**
   * Retrieves all contradictions for the hearing.
   * @returns An array of all stored Contradiction objects.
   */
  public getAllContradictions(): Contradiction[] {
    return Array.from(this.contradictions.values());
  }

  /**
   * Persists the current state of the contradiction store to the cache.
   */
  private persist(): void {
    stateCache.setContradictions(this.hearingId, this.getAllContradictions());
  }
}