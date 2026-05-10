import type { LitigationStage } from '@lib/litigation';

/**
 * The status of an exhibit in the court record.
 */
export enum AdmissibilityStatus {
  FILED = 'FILED', // Submitted to the court, but not yet reviewed for admission.
  CHALLENGED = 'CHALLENGED', // The admissibility of the exhibit is being contested.
  ADMITTED = 'ADMITTED', // The court has ruled the exhibit is admissible.
  REJECTED = 'REJECTED', // The court has ruled the exhibit is inadmissible.
  REFERENCED = 'REFERENCED', // Mentioned in arguments or testimony but not formally admitted as evidence itself.
}

/**
 * Broad categories for classifying evidence.
 */
export enum EvidenceCategory {
  DOCUMENTARY = 'DOCUMENTARY', // Written documents, contracts, emails.
  TESTIMONIAL = 'TESTIMONIAL', // Witness statements, affidavits.
  PHYSICAL = 'PHYSICAL', // Tangible objects.
  DEMONSTRATIVE = 'DEMONSTRATIVE', // Charts, diagrams, models used to illustrate.
  DIGITAL = 'DIGITAL', // Digital files, data, recordings.
}

/**
 * Represents a single piece of evidence (an exhibit) in the court file.
 */
export interface Exhibit {
  exhibitId: string; // Unique internal ID (e.g., UUID).
  exhibitNumber: string; // Court-assigned number (e.g., "P-1", "R-A").
  title: string;
  description: string;
  category: EvidenceCategory;
  submittedBy: 'Petitioner' | 'Respondent' | 'Court'; // The party who filed the evidence.
  filingTimestamp: Date;
  filingStage: LitigationStage; // The procedural stage when the evidence was filed.
  admissibilityStatus: AdmissibilityStatus;
  judicialNotes: string[]; // Notes from the judge regarding this exhibit.
}