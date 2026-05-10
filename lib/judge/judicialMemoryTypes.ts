/**
 * Categories of memories a judge can store to track hearing developments.
 */
export enum MemoryType {
  CONTRADICTION = 'CONTRADICTION', // A party or witness contradicts a prior statement.
  WEAK_PRECEDENT = 'WEAK_PRECEDENT', // Advocate uses a precedent that is easily distinguished or has been criticized.
  REPETITIVE_ARGUMENT = 'REPETITIVE_ARGUMENT', // Advocate repeats the same point without adding new substance.
  EMOTIONAL_REACTION = 'EMOTIONAL_REACTION', // Advocate shows undue emotion (frustration, anger).
  EVIDENCE_INCONSISTENCY = 'EVIDENCE_INCONSISTENCY', // A piece of evidence conflicts with another or with testimony.
  PRIOR_WARNING = 'PRIOR_WARNING', // Judge issued a warning to an advocate (e.g., for being off-topic).
  WITNESS_WARNING = 'WITNESS_WARNING', // Judge issued a warning to a witness.
  WITNESS_IMPEACHED = 'WITNESS_IMPEACHED', // A witness has been successfully impeached.
  ADVOCATE_RESPONSE_ANALYSIS = 'ADVOCATE_RESPONSE_ANALYSIS', // Stores the analysis/quality score of an advocate's response.
  KEY_CONCESSION = 'KEY_CONCESSION', // Advocate makes a significant concession.
  UNANSWERED_QUESTION = 'UNANSWERED_QUESTION', // Advocate evades or fails to answer a direct question from the bench.
}

/**
 * Represents a single, retrievable memory for the judicial AI.
 */
export interface MemoryEntry {
  memoryId: string; // Unique ID for the memory
  hearingId: string;
  timestamp: Date;
  type: MemoryType;
  content: string; // A detailed description of the memory.
  relevance: number; // A score from 0.0 to 1.0 indicating importance.
  relatedEventIds?: string[]; // IDs of HearingEvents that triggered this memory.
}