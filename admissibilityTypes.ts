import type { Exhibit } from './evidenceTypes';

/**
 * The types of legal objections that can be raised against an exhibit.
 */
export enum ObjectionType {
  RELEVANCE = 'RELEVANCE',
  AUTHENTICITY = 'AUTHENTICITY',
  HEARSAY = 'HEARSAY',
  PROCEDURAL_DEFECT = 'PROCEDURAL_DEFECT',
  DUPLICATION = 'DUPLICATION', // Best Evidence Rule
}

/**
 * Represents a formal objection raised against a piece of evidence.
 */
export interface Objection {
  exhibitId: string;
  objectingParty: 'Petitioner' | 'Respondent';
  objectionType: ObjectionType;
  justification: string; // The textual argument for the objection.
}

/**
 * The structured output from the AdmissibilityEngine after evaluating an objection.
 */
export interface AdmissibilityRuling {
  exhibitId: string;
  ruling: 'ADMITTED' | 'REJECTED';
  explanation: string; // The judge's reasoning for the ruling.
  confidenceScore: number; // The engine's confidence in its own ruling (0.0 to 1.0).
}

/**
 * Placeholder for judicial personality traits that influence rulings.
 */
export interface JudicialPersonality {
  strictness: 'strict' | 'moderate' | 'lenient';
  style: 'formal' | 'inquisitorial' | 'pragmatic';
}