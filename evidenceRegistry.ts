import {
  type Exhibit,
  AdmissibilityStatus,
} from './evidenceTypes';
import { stateCache } from '../../stateCache';
import { v4 as uuidv4 } from 'uuid';

// Define the data that can be provided when creating a new exhibit.
export type NewExhibitData = Omit<
  Exhibit,
  | 'exhibitId'
  | 'exhibitNumber'
  | 'filingTimestamp'
  | 'admissibilityStatus'
  | 'judicialNotes'
>;

/**
 * Manages the collection of evidence for a single case.
 * It handles exhibit numbering, status tracking, and persistence.
 */
export class EvidenceRegistry {
  private exhibits: Map<string, Exhibit> = new Map();
  public readonly caseId: string;

  private constructor(caseId: string) {
    this.caseId = caseId;
  }

  /**
   * Asynchronously retrieves or creates an EvidenceRegistry for a given case ID.
   * This factory method handles persistence by interacting with the state cache.
   * @param caseId The unique identifier for the case.
   * @returns A promise that resolves to an EvidenceRegistry instance.
   */
  public static async getRegistry(caseId: string): Promise<EvidenceRegistry> {
    const registry = new EvidenceRegistry(caseId);
    const cachedExhibits = stateCache.getEvidenceRegistry(caseId);
    if (cachedExhibits) {
      registry.exhibits = new Map(cachedExhibits.map(e => [e.exhibitId, e]));
      console.log(`[EvidenceRegistry] Loaded ${registry.exhibits.size} exhibits for case '${caseId}' from cache.`);
    } else {
      console.log(`[EvidenceRegistry] Creating new registry for case '${caseId}'.`);
    }
    return registry;
  }

  /**
   * Generates the next exhibit number for a given party.
   * e.g., "P-1", "P-2" for Petitioner, "R-1", "R-2" for Respondent.
   * @param submittedBy The party submitting the evidence.
   * @returns The next available exhibit number as a string.
   */
  private getNextExhibitNumber(submittedBy: 'Petitioner' | 'Respondent' | 'Court'): string {
    const prefix = submittedBy === 'Petitioner' ? 'P' : submittedBy === 'Respondent' ? 'R' : 'C';
    const partyExhibits = Array.from(this.exhibits.values()).filter(
      e => e.submittedBy === submittedBy
    );
    return `${prefix}-${partyExhibits.length + 1}`;
  }

  /**
   * Files a new exhibit, assigning it an ID and number.
   * @param data The data for the new exhibit.
   * @returns The newly created Exhibit object.
   */
  public addExhibit(data: NewExhibitData): Exhibit {
    const newExhibit: Exhibit = {
      ...data,
      exhibitId: uuidv4(),
      exhibitNumber: this.getNextExhibitNumber(data.submittedBy),
      filingTimestamp: new Date(),
      admissibilityStatus: AdmissibilityStatus.FILED,
      judicialNotes: [],
    };

    this.exhibits.set(newExhibit.exhibitId, newExhibit);
    this.persist();
    console.log(`[EvidenceRegistry] Added exhibit '${newExhibit.exhibitNumber}' (${newExhibit.exhibitId}) for case '${this.caseId}'.`);
    return newExhibit;
  }

  /**
   * Updates the status of an existing exhibit.
   * @param exhibitId The ID of the exhibit to update.
   * @param newStatus The new admissibility status.
   * @param judicialNote An optional note from the judge explaining the status change.
   */
  public updateExhibitStatus(exhibitId: string, newStatus: AdmissibilityStatus, judicialNote?: string): void {
    const exhibit = this.exhibits.get(exhibitId);
    if (!exhibit) {
      throw new Error(`Exhibit with ID '${exhibitId}' not found in registry for case '${this.caseId}'.`);
    }

    exhibit.admissibilityStatus = newStatus;
    if (judicialNote) {
      exhibit.judicialNotes.push(`[${new Date().toISOString()}] Status changed to ${newStatus}: ${judicialNote}`);
    }

    this.persist();
    console.log(`[EvidenceRegistry] Updated exhibit '${exhibit.exhibitNumber}' status to '${newStatus}'.`);
  }
  
  /**
   * Adds a judicial note to an exhibit without changing its status.
   * @param exhibitId The ID of the exhibit.
   * @param note The note to add.
   */
  public addJudicialNote(exhibitId: string, note: string): void {
    const exhibit = this.exhibits.get(exhibitId);
    if (!exhibit) {
      throw new Error(`Exhibit with ID '${exhibitId}' not found in registry for case '${this.caseId}'.`);
    }
    exhibit.judicialNotes.push(`[${new Date().toISOString()}] Note: ${note}`);
    this.persist();
  }

  /**
   * Retrieves a single exhibit by its ID.
   * @param exhibitId The ID of the exhibit.
   * @returns The Exhibit object or undefined if not found.
   */
  public getExhibit(exhibitId: string): Exhibit | undefined {
    return this.exhibits.get(exhibitId);
  }

  /**
   * Retrieves all exhibits in the registry.
   * @returns An array of all Exhibit objects.
   */
  public getAllExhibits(): Exhibit[] {
    return Array.from(this.exhibits.values());
  }

  /**
   * Persists the current state of the evidence registry to the cache.
   */
  private persist(): void {
    stateCache.setEvidenceRegistry(this.caseId, this.getAllExhibits());
  }
}