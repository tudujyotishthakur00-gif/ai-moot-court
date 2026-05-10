import { LitigationStateMachine } from '@lib/litigation';
import { EvidenceState } from '@lib/evidence';
import { JudgmentState } from '@lib/judgment';
import type { Exhibit } from '@lib/evidence/evidenceTypes';
import type { MemoryEntry } from '@lib/judge/judicialMemoryTypes';
import type { Contradiction } from '@lib/contradiction/contradictionTypes';
import type { WitnessEngineState } from '@lib/witness/witnessTypes';
import { ProceduralTimelineEngine } from '@lib/procedural-timeline/proceduralTimelineEngine';

/**
 * A simple in-memory cache to simulate a persistent server-side store like Redis.
 * This holds various state objects for each active case, keyed by case ID and a type suffix.
 *
 * In a production, multi-server environment, this Map would be replaced with
 * a connection to a shared Redis or Memcached instance.
 *
 * Example keys:
 * - 'case-123-sm' -> LitigationStateMachine history
 * - 'case-123-es' -> EvidenceState
 * - 'case-123-js' -> JudgmentState
 * - 'case-123-pte' -> ProceduralTimelineEngine history
 * - 'case-123-jms' -> JudicialMemoryStore memories
 * - 'case-123-cs'  -> ContradictionStore contradictions
 * - 'case-123-er' -> EvidenceRegistry exhibits
 * - 'case-123-we'  -> WitnessEngine state
 */
const caseDataCache = new Map<string, any>();

class StateCacheManager {
  public getStateMachine(caseId: string): LitigationStateMachine | undefined {
    // In a real Redis implementation, this would be an async `redis.get()` call.
    const key = `${caseId}-sm`;
    console.log(`[Cache] GET: ${key}`);
    const state = caseDataCache.get(key);
    if (state) {
      // Re-hydrate the class instance from its serializable history.
      // This pattern is crucial for real persistence.
      const sm = new LitigationStateMachine(caseId);
      sm.rehydrate(state.history);
      return sm;
    }
    return undefined;
  }

  public setStateMachine(caseId: string, stateMachine: LitigationStateMachine): void {
    // In a real Redis implementation, this would be an async `redis.set()` call
    // with a TTL (Time To Live) to automatically expire old sessions.
    const key = `${caseId}-sm`;
    console.log(`[Cache] SET: ${key} to stage '${stateMachine.getCurrentStage()}'`);
    // Store a serializable version of the state machine, not the instance itself.
    caseDataCache.set(key, { history: stateMachine.getHistory() });
  }

  public getEvidenceState(caseId: string): EvidenceState | undefined {
    const key = `${caseId}-es`;
    console.log(`[Cache] GET: ${key}`);
    return caseDataCache.get(key);
  }

  public setEvidenceState(caseId: string, evidenceState: EvidenceState): void {
    const key = `${caseId}-es`;
    console.log(`[Cache] SET: ${key}`);
    caseDataCache.set(key, evidenceState);
  }

  public getJudgmentState(caseId: string): JudgmentState | undefined {
    const key = `${caseId}-js`;
    console.log(`[Cache] GET: ${key}`);
    return caseDataCache.get(key);
  }

  public setJudgmentState(caseId: string, judgmentState: JudgmentState): void {
    const key = `${caseId}-js`;
    console.log(`[Cache] SET: ${key}`);
    caseDataCache.set(key, judgmentState);
  }

  public getTimelineEngine(caseId: string): ProceduralTimelineEngine | undefined {
    const key = `${caseId}-pte`;
    console.log(`[Cache] GET: ${key}`);
    const state = caseDataCache.get(key);
    if (state && state.history) {
      // Re-hydrate the class instance from its serializable history.
      const engine = new ProceduralTimelineEngine(caseId);
      engine.rehydrate(state.history);
      return engine;
    }
    return undefined;
  }

  public setTimelineEngine(caseId: string, engine: ProceduralTimelineEngine): void {
    // In a real Redis implementation, this would be an async `redis.set()` call
    // with a TTL (Time To Live) to automatically expire old sessions.
    const key = `${caseId}-pte`;
    console.log(`[Cache] SET: ${key} to stage '${engine.getCurrentStage()}'`);
    // Store a serializable version of the engine, not the instance itself.
    caseDataCache.set(key, { history: engine.getHistory() });
  }

  public getJudicialMemories(caseId: string): MemoryEntry[] | undefined {
    const key = `${caseId}-jms`;
    console.log(`[Cache] GET: ${key}`);
    const memories = caseDataCache.get(key);
    // Dates are not preserved as Date objects during JSON stringify/parse simulation.
    // In a real system, they'd be ISO strings. We re-hydrate them here.
    if (!memories) return undefined;
    return memories.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
  }

  public setJudicialMemories(caseId: string, memories: MemoryEntry[]): void {
    const key = `${caseId}-jms`;
    console.log(`[Cache] SET: ${key} with ${memories.length} memories.`);
    // The data is serializable and can be stored directly.
    caseDataCache.set(key, memories);
  }

  public getEvidenceRegistry(caseId: string): Exhibit[] | undefined {
    const key = `${caseId}-er`;
    console.log(`[Cache] GET: ${key}`);
    return caseDataCache.get(key);
  }

  public setEvidenceRegistry(caseId: string, exhibits: Exhibit[]): void {
    // In a real Redis implementation, this would be an async `redis.set()` call
    // with a TTL (Time To Live) to automatically expire old sessions.
    const key = `${caseId}-er`;
    console.log(`[Cache] SET: ${key} with ${exhibits.length} exhibits.`);
    // Store the array of exhibits directly as it's serializable.
    caseDataCache.set(key, exhibits);
  }

  public getContradictions(caseId: string): Contradiction[] | undefined {
    const key = `${caseId}-cs`;
    console.log(`[Cache] GET: ${key}`);
    const contradictions = caseDataCache.get(key);
    if (!contradictions) return undefined;
    // Re-hydrate dates
    return contradictions.map((c: any) => ({
      ...c,
      timestamp: new Date(c.timestamp),
    }));
  }

  public setContradictions(caseId: string, contradictions: Contradiction[]): void {
    const key = `${caseId}-cs`;
    console.log(`[Cache] SET: ${key} with ${contradictions.length} contradictions.`);
    caseDataCache.set(key, contradictions);
  }

  public getWitnessEngineState(caseId: string): WitnessEngineState | undefined {
    const key = `${caseId}-we`;
    console.log(`[Cache] GET: ${key}`);
    const state = caseDataCache.get(key);
    if (!state) return undefined;

    // Re-hydrate dates which are lost in JSON simulation
    Object.values(state.witnesses).forEach((witness: any) => {
      witness.testimonyLog.forEach((entry: any) => {
        entry.timestamp = new Date(entry.timestamp);
      });
      witness.judicialWarnings.forEach((warning: any) => {
        warning.timestamp = new Date(warning.timestamp);
      });
    });
    return state;
  }

  public setWitnessEngineState(caseId: string, state: WitnessEngineState): void {
    const key = `${caseId}-we`;
    console.log(`[Cache] SET: ${key} with ${Object.keys(state.witnesses).length} witnesses.`);
    caseDataCache.set(key, state);
  }
}

// Export a singleton instance to be used across the server.
export const stateCache = new StateCacheManager();