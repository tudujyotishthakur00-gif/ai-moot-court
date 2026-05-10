import type { AnyCourtroomEvent, CourtSessionState } from './courtroomStateTypes';
import { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

/**
 * Enforces the procedural rules of the courtroom.
 * It validates events against the current state to prevent invalid actions.
 */
export class ProceduralIntegrityEngine {
  /**
   * Validates if an event is allowed given the current state of the hearing.
   * @param event The event to validate.
   * @param currentState The current state of the courtroom.
   * @returns A validation result.
   */
  public validateEvent(
    event: AnyCourtroomEvent,
    currentState: CourtSessionState,
  ): { isValid: boolean; reason?: string } {
    switch (event.type) {
      case 'EVIDENCE_SUBMITTED':
        // Rule: Evidence cannot be submitted during final arguments or judgment.
        const forbiddenStages = [HearingStage.FINAL_SUBMISSIONS, HearingStage.JUDGMENT_RESERVED, HearingStage.JUDGMENT_DELIVERED];
        if (forbiddenStages.includes(currentState.currentStage)) {
          return { isValid: false, reason: `Cannot submit evidence during the ${currentState.currentStage} stage.` };
        }
        break;

      // Add more validation rules here...
    }

    return { isValid: true };
  }
}