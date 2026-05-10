import { EvidenceState, Witness, WitnessStatus, ExaminationType } from './types';
import { stateCache } from '../../stateCache';

/**
 * Manages the detailed sub-workflow for the evidence stage of a case.
 * This orchestrator handles witness lists, examination states, and overall progression
 * of the evidence phase.
 */
export class EvidenceManager {
  private state: EvidenceState;

  private constructor(state: EvidenceState) {
    this.state = state;
  }

  /**
   * Retrieves or creates an EvidenceManager for a given case ID.
   * It handles persistence by interacting with the state cache.
   * @param caseId The unique identifier for the case.
   * @returns A promise that resolves to an EvidenceManager instance.
   */
  public static async getManager(caseId: string): Promise<EvidenceManager> {
    let state = stateCache.getEvidenceState(caseId);
    if (!state) {
      console.log(`[Evidence] No existing evidence state for case '${caseId}'. Creating new one.`);
      state = {
        caseId,
        petitionerWitnesses: [],
        respondentWitnesses: [],
        isConcluded: false,
      };
      stateCache.setEvidenceState(caseId, state);
    } else {
      console.log(`[Evidence] Loaded evidence state for case '${caseId}'.`);
    }
    return new EvidenceManager(state);
  }

  private async persistState(): Promise<void> {
    stateCache.setEvidenceState(this.state.caseId, this.state);
  }

  public async submitWitnessList(side: 'PETITIONER' | 'RESPONDENT', witnessNames: string[]): Promise<void> {
    const witnesses: Witness[] = witnessNames.map((name, index) => ({
      witnessId: `${side.toLowerCase()}-w-${index + 1}`,
      name,
      for: side,
      status: WitnessStatus.PENDING,
    }));

    if (side === 'PETITIONER') {
      this.state.petitionerWitnesses = witnesses;
    } else {
      this.state.respondentWitnesses = witnesses;
    }
    await this.persistState();
    console.log(`[Evidence] Witness list for ${side} submitted for case '${this.state.caseId}'.`);
  }

  public async callNextWitness(side: 'PETITIONER' | 'RESPONDENT'): Promise<Witness | null> {
    const witnessList = side === 'PETITIONER' ? this.state.petitionerWitnesses : this.state.respondentWitnesses;
    const nextWitness = witnessList.find(w => w.status === WitnessStatus.PENDING);

    if (this.state.currentWitnessId) {
        throw new Error('Cannot call a new witness while another is under examination.');
    }

    if (nextWitness) {
      nextWitness.status = WitnessStatus.UNDER_EXAMINATION;
      nextWitness.currentExamination = ExaminationType.EXAMINATION_IN_CHIEF;
      this.state.currentWitnessId = nextWitness.witnessId;
      await this.persistState();
      console.log(`[Evidence] Witness '${nextWitness.name}' called for Examination-in-Chief.`);
      return nextWitness;
    }

    console.log(`[Evidence] No more pending witnesses for ${side}.`);
    return null;
  }

  public async beginCrossExamination(): Promise<Witness | null> {
    const currentWitness = this.getCurrentWitness();
    if (!currentWitness) {
      throw new Error('No witness is currently under examination.');
    }
    if (currentWitness.currentExamination !== ExaminationType.EXAMINATION_IN_CHIEF) {
        throw new Error('Cross-examination can only follow Examination-in-Chief.');
    }

    currentWitness.currentExamination = ExaminationType.CROSS_EXAMINATION;
    await this.persistState();
    console.log(`[Evidence] Witness '${currentWitness.name}' is now under Cross-Examination.`);
    return currentWitness;
  }

  public async dischargeCurrentWitness(): Promise<void> {
    const currentWitness = this.getCurrentWitness();
    if (!currentWitness) {
      throw new Error('No witness to discharge.');
    }
    currentWitness.status = WitnessStatus.DISCHARGED;
    delete currentWitness.currentExamination;
    this.state.currentWitnessId = undefined;
    await this.persistState();
    console.log(`[Evidence] Witness '${currentWitness.name}' has been discharged.`);
  }

  public getCurrentWitness(): Witness | undefined {
    if (!this.state.currentWitnessId) return undefined;
    return [...this.state.petitionerWitnesses, ...this.state.respondentWitnesses].find(
      w => w.witnessId === this.state.currentWitnessId
    );
  }
}