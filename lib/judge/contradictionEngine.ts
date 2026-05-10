import { type AnyHearingEvent } from '@lib/hearing-state/hearingStateTypes';
import {
  type Contradiction,
  ContradictionSeverity,
  type ContradictionSource,
} from './contradictionTypes';
import { v4 as uuidv4 } from 'uuid';
import type { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

/**
 * A simplified engine to detect contradictions within a hearing's event log.
 * In a real-world application, this would be replaced by a sophisticated NLP model
 * capable of semantic analysis, entity recognition, and logical inference.
 */
export class ContradictionEngine {
  /**
   * Analyzes the event log for potential contradictions between arguments.
   * This is a heuristic-based approach.
   * @param eventLog The full log of hearing events.
   * @param hearingId The ID of the hearing.
   * @param currentStage The current procedural stage.
   * @returns An array of detected contradictions.
   */
  public detect(
    eventLog: readonly AnyHearingEvent[],
    hearingId: string,
    currentStage: HearingStage,
  ): Contradiction[] {
    const contradictions: Contradiction[] = [];
    const argumentEvents = eventLog.filter(event => event.type === 'ARGUMENT_MADE');

    // This is O(n^2), acceptable for a small number of arguments but should be optimized for large cases.
    for (let i = 0; i < argumentEvents.length; i++) {
      for (let j = i + 1; j < argumentEvents.length; j++) {
        const eventA = argumentEvents[i];
        const eventB = argumentEvents[j];

        if (eventA.type !== 'ARGUMENT_MADE' || eventB.type !== 'ARGUMENT_MADE') continue;

        // Heuristic: Check for simple negations on a key term.
        const textA = eventA.payload.text.toLowerCase();
        const textB = eventB.payload.text.toLowerCase();

        const hasNegation =
          (textA.includes(' was present') && textB.includes(' was not present')) ||
          (textB.includes(' was present') && textA.includes(' was not present'));

        if (hasNegation) {
          const sourceA: ContradictionSource = {
            sourceId: eventA.eventId,
            sourceType: 'Argument',
            content: eventA.payload.text,
            author: eventA.payload.speaker,
          };

          const sourceB: ContradictionSource = {
            sourceId: eventB.eventId,
            sourceType: 'Argument',
            content: eventB.payload.text,
            author: eventB.payload.speaker,
          };

          contradictions.push({
            contradictionId: uuidv4(),
            hearingId,
            sourceA,
            sourceB,
            severity: ContradictionSeverity.HIGH,
            severityScore: 0.9,
            legalImpact: 'Directly contradicts a factual assertion. This may severely undermine credibility if not addressed.',
            detectedAtStage: currentStage,
            timestamp: new Date(),
          });
        }
      }
    }
    return contradictions;
  }
}