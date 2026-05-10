import { v4 as uuidv4 } from 'uuid';
import { stateCache } from '../../stateCache';
import {
  type Witness,
  type WitnessPersona,
  type TestimonyEntry,
  type WitnessEngineState,
} from './witnessTypes';
import { ProceduralTimelineEngine } from '@lib/procedural-timeline/proceduralTimelineEngine';
import { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';
import { JudicialMemoryStore } from '@lib/judge/judicialMemoryStore';
import { MemoryType } from '@lib/judge/judicialMemoryTypes';
import { HearingStateManager } from '@lib/judge/hearingStateManager';
import type { WitnessTestimonyPayload } from '@lib/judge/hearingStateTypes';

/**
 * Manages the lifecycle and state of all witnesses within a hearing.
 * It handles testimony recording, dynamic attribute updates (credibility, nervousness),
 * and judicial interactions related to witnesses.
 */
export class WitnessEngine {
  private state: WitnessEngineState;
  public readonly hearingId: string;

  private constructor(hearingId: string, initialState?: WitnessEngineState) {
    this.hearingId = hearingId;
    this.state = initialState ?? { witnesses: {} };
  }

  /**
   * Asynchronously retrieves or creates a WitnessEngine for a given hearing ID.
   * This factory method handles persistence by interacting with the state cache.
   * @param hearingId The unique identifier for the hearing.
   * @returns A promise that resolves to a WitnessEngine instance.
   */
  public static async getEngine(hearingId: string): Promise<WitnessEngine> {
    const cachedState = stateCache.getWitnessEngineState(hearingId);
    if (cachedState) {
      console.log(`[WitnessEngine] Loaded state for hearing '${hearingId}' from cache.`);
      return new WitnessEngine(hearingId, cachedState);
    }
    console.log(`[WitnessEngine] Creating new engine for hearing '${hearingId}'.`);
    return new WitnessEngine(hearingId);
  }

  /**
   * Creates a new witness and adds them to the hearing.
   * @param name The name of the witness.
   * @param persona The intrinsic traits of the witness.
   * @returns The newly created Witness object.
   */
  public createWitness(name: string, persona: WitnessPersona): Witness {
    const witnessId = uuidv4();
    const newWitness: Witness = {
      witnessId,
      hearingId: this.hearingId,
      name,
      persona,
      dynamicState: {
        currentCredibilityScore: persona.baseCredibility,
        currentConsistencyScore: persona.consistency,
        currentNervousness: 0.1, // Start with low nervousness
      },
      testimonyLog: [],
      judicialWarnings: [],
    };
    this.state.witnesses[witnessId] = newWitness;
    this.persist();
    console.log(`[WitnessEngine] Created witness '${name}' (${witnessId}) for hearing '${this.hearingId}'.`);
    return newWitness;
  }

  /**
   * Records a piece of testimony for a witness and updates their state.
   * @param witnessId The ID of the witness testifying.
   * @param text The content of the testimony.
   * @param examinationType The type of examination.
   */
  public async recordTestimony(
    witnessId: string,
    text: string,
    examinationType: WitnessTestimonyPayload['examinationType'],
  ): Promise<void> {
    const witness = this.getWitness(witnessId);
    const timelineEngine = await ProceduralTimelineEngine.getEngine(this.hearingId);
    const currentStage = timelineEngine.getCurrentStage();

    // Procedural validation
    const isCross = currentStage === HearingStage.CROSS_EXAMINATION;
    if (examinationType === 'CROSS_EXAMINATION' && !isCross) {
      throw new Error('Cannot record cross-examination testimony outside of the CROSS_EXAMINATION stage.');
    }

    const testimonyEntry: TestimonyEntry = {
      testimonyId: uuidv4(),
      examinationType,
      text,
      timestamp: new Date(),
    };
    witness.testimonyLog.push(testimonyEntry);

    // --- INTEGRATION: Record testimony in the central hearing event log ---
    const hearingStateManager = await HearingStateManager.getManager(this.hearingId);
    await hearingStateManager.recordWitnessTestimony({
      witnessName: witness.name,
      examinationType: examinationType,
      testimony: text,
    });
    // --- END INTEGRATION ---

    // Dynamically update witness state
    if (examinationType === 'CROSS_EXAMINATION') {
      witness.dynamicState.currentNervousness += 0.1 * (1 - witness.persona.nervousnessFactor);
    }

    // Simple contradiction check (heuristic)
    const hasContradiction = witness.testimonyLog.some(
      entry => entry.text.includes('was present') && text.includes('was not present'),
    );
    if (hasContradiction) {
      await this.exposeContradiction(witnessId, 'Witness contradicted a prior statement regarding presence.');
    }

    this.persist();
  }

  /**
   * Simulates a judicial warning being issued to a witness.
   * @param witnessId The ID of the witness.
   * @param reason The reason for the warning.
   */
  public async issueWarning(witnessId: string, reason: string): Promise<void> {
    const witness = this.getWitness(witnessId);
    witness.judicialWarnings.push({ reason, timestamp: new Date() });
    witness.dynamicState.currentNervousness = Math.min(1.0, witness.dynamicState.currentNervousness + 0.2);
    witness.dynamicState.currentCredibilityScore = Math.max(0.0, witness.dynamicState.currentCredibilityScore - 0.05);

    // Integration with Judicial Memory
    const memoryStore = await JudicialMemoryStore.getStore(this.hearingId);
    const memoryContent = `Issued a warning to witness '${witness.name}' for: ${reason}. Their credibility and composure were noted to be affected.`;
    memoryStore.addMemory(
      MemoryType.WITNESS_WARNING,
      memoryContent,
      0.6, // Warnings are moderately relevant
      [witness.witnessId],
    );

    this.persist();
    console.log(`[WitnessEngine] Judge issued warning to witness '${witness.name}': ${reason}`);
  }

  /**
   * Simulates the impeachment of a witness's credibility.
   * @param witnessId The ID of the witness to impeach.
   * @param justification The reason for the impeachment.
   */
  public async impeach(witnessId: string, justification: string): Promise<void> {
    const witness = this.getWitness(witnessId);
    witness.dynamicState.currentCredibilityScore *= 0.5; // Halve credibility
    witness.dynamicState.currentConsistencyScore *= 0.7; // Reduce consistency

    // Integration with Judicial Memory
    const memoryStore = await JudicialMemoryStore.getStore(this.hearingId);
    const memoryContent = `Witness '${witness.name}' was impeached. Justification: ${justification}. Their credibility is now severely diminished.`;
    memoryStore.addMemory(
      MemoryType.WITNESS_IMPEACHED,
      memoryContent,
      0.9, // Impeachment is highly relevant
      [witness.witnessId],
    );

    this.persist();
    console.log(`[WitnessEngine] Witness '${witness.name}' impeached. Reason: ${justification}`);
  }

  /**
   * Exposes a contradiction in a witness's testimony, affecting their scores.
   * @param witnessId The ID of the witness.
   * @param details A description of the contradiction.
   */
  public async exposeContradiction(witnessId: string, details: string): Promise<void> {
    const witness = this.getWitness(witnessId);
    witness.dynamicState.currentConsistencyScore = Math.max(0.0, witness.dynamicState.currentConsistencyScore - 0.3);
    witness.dynamicState.currentCredibilityScore = Math.max(0.0, witness.dynamicState.currentCredibilityScore - 0.2);

    // Integration with Judicial Memory
    const memoryStore = await JudicialMemoryStore.getStore(this.hearingId);
    const memoryContent = `A contradiction was exposed in the testimony of witness '${witness.name}'. Details: ${details}. This impacts their consistency and credibility.`;
    memoryStore.addMemory(
      MemoryType.CONTRADICTION,
      memoryContent,
      0.8, // Contradictions are very relevant
      [witness.witnessId],
    );

    this.persist();
    console.log(`[WitnessEngine] Contradiction exposed for witness '${witness.name}': ${details}`);
  }

  public getWitness(witnessId: string): Witness {
    const witness = this.state.witnesses[witnessId];
    if (!witness) {
      throw new Error(`Witness with ID '${witnessId}' not found in hearing '${this.hearingId}'.`);
    }
    return witness;
  }

  public getAllWitnesses(): Witness[] {
    return Object.values(this.state.witnesses);
  }

  private persist(): void {
    stateCache.setWitnessEngineState(this.hearingId, this.state);
  }
}