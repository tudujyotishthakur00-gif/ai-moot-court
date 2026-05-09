import { LitigationStage } from '@lib/litigation';
import { LitigationRole, ProceduralAction } from './types';

type AuthorityMatrix = Partial<Record<LitigationStage, Partial<Record<LitigationRole, Partial<Record<ProceduralAction, number>>>>>>;

const counselActions = {
  [ProceduralAction.PRESENT_ARGUMENT]: 1,
  [ProceduralAction.RAISE_OBJECTION]: 0.8,
};

export const PROCEDURAL_AUTHORITY_MATRIX: AuthorityMatrix = {
  [LitigationStage.DRAFTING]: {
    [LitigationRole.PLAINTIFF_COUNSEL]: { [ProceduralAction.FILE_DOCUMENT]: 0.7 },
    [LitigationRole.DEFENDANT_COUNSEL]: { [ProceduralAction.FILE_DOCUMENT]: 0.4 },
  },
  [LitigationStage.FILED]: {
    [LitigationRole.REGISTRY_CLERK]: { [ProceduralAction.FILE_DOCUMENT]: 0.8 },
  },
  [LitigationStage.SCRUTINY]: {
    [LitigationRole.REGISTRY_CLERK]: { [ProceduralAction.FILE_DOCUMENT]: 1 },
  },
  [LitigationStage.PLEADINGS]: {
    [LitigationRole.PLAINTIFF_COUNSEL]: { [ProceduralAction.FILE_DOCUMENT]: 0.9 },
    [LitigationRole.DEFENDANT_COUNSEL]: { [ProceduralAction.FILE_DOCUMENT]: 0.9 },
  },
  [LitigationStage.ARGUMENTS]: {
    [LitigationRole.PLAINTIFF_COUNSEL]: counselActions,
    [LitigationRole.DEFENDANT_COUNSEL]: counselActions,
    [LitigationRole.JUDGE]: {
      [ProceduralAction.RAISE_OBJECTION]: 0.7,
      [ProceduralAction.DELIVER_JUDGMENT]: 0.8,
    },
  },
  [LitigationStage.JUDGMENT]: {
    [LitigationRole.JUDGE]: { [ProceduralAction.DELIVER_JUDGMENT]: 1 },
  },
};

export function calculateProbabilisticAuthority(
  stage: LitigationStage,
  role: LitigationRole,
  action: ProceduralAction
): number {
  return PROCEDURAL_AUTHORITY_MATRIX[stage]?.[role]?.[action] ?? 0;
}
