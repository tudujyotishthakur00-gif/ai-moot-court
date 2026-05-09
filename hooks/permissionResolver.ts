/**
 * @file Implements the PermissionResolver for checking role-based actions.
 */

import { LitigationStage } from '@lib/litigation';
import { calculateProbabilisticAuthority, CaseContext } from './policyEngine';
import { LitigationRole, PermissionResult, ProceduralAction } from '@lib/quantum-rbac/types';

/**
 * Resolves procedural permissions for roles based on the current case state
 * using the quantum-inspired policy engine.
 */
export class PermissionResolver {
  private currentStage: LitigationStage;
  private caseContext?: CaseContext;

  /**
   * @param currentStage The current stage of the litigation.
   * @param caseContext Optional context about the case (e.g., recent events).
   */
  constructor(currentStage: LitigationStage, caseContext?: CaseContext) {
    this.currentStage = currentStage;
    this.caseContext = caseContext;
  }

  /**
   * Checks if a role can perform a specific action in the current context.
   * This performs a "measurement" on the probabilistic authority.
   * @param role The role to check.
   * @param action The action to check.
   * @param measurementThreshold The probability threshold to be considered "allowed".
   * @returns A PermissionResult object.
   */
  public check(
    role: LitigationRole,
    action: ProceduralAction,
    measurementThreshold: number = 0.5
  ): PermissionResult {
    const probability = calculateProbabilisticAuthority(role, action, this.currentStage, this.caseContext);

    const isAllowed = probability >= measurementThreshold;

    let reason = `Action '${action}' for role '${role}' at stage '${this.currentStage}' has a ${Math.round(
      probability * 100
    )}% probability.`;
    if (isAllowed) {
      reason += ` This meets the >=${measurementThreshold * 100}% threshold.`;
    } else {
      reason += ` This does not meet the >=${measurementThreshold * 100}% threshold.`;
    }

    return {
      isAllowed,
      probability,
      stage: this.currentStage,
      reason,
    };
  }

  /**
   * Returns a "superposition" of all possible actions for a role at the current stage,
   * along with their respective probabilities.
   * @param role The role to get potential actions for.
   * @returns A map of possible actions to their probabilities.
   */
  public getPermissionSuperposition(role: LitigationRole): Map<ProceduralAction, number> {
    const potentialActions = new Map<ProceduralAction, number>();

    // Iterate over all defined actions to calculate their probability for the given role and stage
    for (const action of Object.values(ProceduralAction)) {
      const probability = calculateProbabilisticAuthority(role, action, this.currentStage, this.caseContext);
      if (probability > 0) {
        potentialActions.set(action, probability);
      }
    }
    return potentialActions;
  }
}