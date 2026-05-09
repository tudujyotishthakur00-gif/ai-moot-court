import { LitigationStage } from '@lib/litigation';
import { calculateProbabilisticAuthority, PROCEDURAL_AUTHORITY_MATRIX } from './policyEngine';
import { LitigationRole, PermissionResult, ProceduralAction } from './types';

export class PermissionResolver {
  constructor(private readonly stage: LitigationStage, private readonly threshold = 0.5) {}

  public check(role: LitigationRole, action: ProceduralAction): PermissionResult {
    const probability = calculateProbabilisticAuthority(this.stage, role, action);
    const isAllowed = probability >= this.threshold;

    return {
      isAllowed,
      probability,
      reason: isAllowed
        ? `Action '${action}' is available at ${Math.round(probability * 100)}% authority.`
        : `Action '${action}' is unavailable at the current stage.`,
    };
  }

  public getPermissionSuperposition(role: LitigationRole): Map<ProceduralAction, number> {
    const actions = PROCEDURAL_AUTHORITY_MATRIX[this.stage]?.[role] ?? {};
    return new Map(Object.entries(actions) as [ProceduralAction, number][]);
  }
}
