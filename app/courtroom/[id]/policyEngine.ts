/**
 * @file Implements the Quantum Policy Engine for procedural authority.
 */

import { LitigationStage } from '@lib/litigation';
import { LitigationRole, ProceduralAction } from '@lib/quantum-rbac/types';

/**
 * Defines the contextual information about a case that can influence permissions.
 */
export interface CaseContext {
  hasDefects?: boolean;
}

/**
 * A classical matrix defining the baseline procedural authority for each role at each stage.
 * This represents the "rules as written".
 */
const PROCEDURAL_AUTHORITY_MATRIX: Partial<Record<LitigationRole, Partial<Record<LitigationStage, ProceduralAction[]>>>> = {
  [LitigationRole.PLAINTIFF_COUNSEL]: {
    [LitigationStage.DRAFTING]: [ProceduralAction.FILE_PETITION],
    [LitigationStage.PLEADINGS]: [ProceduralAction.FILE_WRITTEN_STATEMENT],
    [LitigationStage.ARGUMENTS]: [ProceduralAction.PRESENT_ARGUMENT, ProceduralAction.RAISE_OBJECTION],
    [LitigationStage.EVIDENCE]: [ProceduralAction.EXAMINE_WITNESS],
  },
  [LitigationRole.DEFENDANT_COUNSEL]: {
    [LitigationStage.PLEADINGS]: [ProceduralAction.FILE_WRITTEN_STATEMENT],
    [LitigationStage.ARGUMENTS]: [ProceduralAction.PRESENT_ARGUMENT, ProceduralAction.RAISE_OBJECTION],
    [LitigationStage.EVIDENCE]: [ProceduralAction.EXAMINE_WITNESS],
  },
  [LitigationRole.JUDGE]: {
    [LitigationStage.ADMISSION]: [ProceduralAction.ADMIT_CASE, ProceduralAction.DISMISS_CASE, ProceduralAction.ISSUE_NOTICE],
    [LitigationStage.ISSUES]: [ProceduralAction.FRAME_ISSUES],
    [LitigationStage.ARGUMENTS]: [ProceduralAction.DELIVER_JUDGMENT],
    [LitigationStage.JUDGMENT]: [ProceduralAction.DELIVER_JUDGMENT],
  },
  [LitigationRole.REGISTRY_OFFICER]: {
    [LitigationStage.FILED]: [ProceduralAction.SCRUTINIZE_FILING],
    [LitigationStage.REGISTERED]: [ProceduralAction.LIST_CASE],
  },
  [LitigationRole.PROCESS_SERVER]: {
    [LitigationStage.NOTICE]: [ProceduralAction.SERVE_NOTICE],
  },
};

/**
 * Checks if a role has a baseline, classical permission to perform an action at a given stage.
 * @param role The role to check.
 * @param action The action to check.
 * @param stage The current litigation stage.
 * @returns True if the action is in the matrix for the role and stage.
 */
function hasClassicalPermission(role: LitigationRole, action: ProceduralAction, stage: LitigationStage): boolean {
  return PROCEDURAL_AUTHORITY_MATRIX[role]?.[stage]?.includes(action) ?? false;
}

/**
 * Calculates the quantum-inspired probabilistic authority for a role to perform an action.
 * This models the dynamic and context-sensitive nature of courtroom authority.
 *
 * @param role The role performing the action.
 * @param action The action being attempted.
 * @param stage The current litigation stage.
 * @param caseContext Optional context, like recent events, that could "entangle" permissions.
 * @returns A probability (0 to 1) of the action being permissible.
 */
export function calculateProbabilisticAuthority(
  role: LitigationRole,
  action: ProceduralAction,
  stage: LitigationStage,
  caseContext?: CaseContext
): number {
  // Start with the classical permission. If it's not in the rulebook, probability is 0.
  if (!hasClassicalPermission(role, action, stage)) {
    return 0;
  }

  // Base probability is 1 if classically allowed.
  let probability = 1.0;

  // --- Apply Quantum-Inspired "Entanglement" Rules ---

  // Example 1: If a filing has defects, the counsel's authority to file again is diminished
  // until the 'DEFECTS' stage is resolved. This simulates a temporary state change.
  if (
    (role === LitigationRole.PLAINTIFF_COUNSEL || role === LitigationRole.DEFENDANT_COUNSEL) &&
    action === ProceduralAction.FILE_WRITTEN_STATEMENT &&
    caseContext?.hasDefects
  ) {
    probability *= 0.1; // Authority is reduced by 90%
  }

  // Example 2: A Judge's authority to deliver a judgment is only truly 1.0 at the very end of arguments.
  if (action === ProceduralAction.DELIVER_JUDGMENT && stage === LitigationStage.ARGUMENTS) {
    probability = 0.8; // High, but not certain until the very end.
  }

  return Math.max(0, Math.min(1, probability));
}
