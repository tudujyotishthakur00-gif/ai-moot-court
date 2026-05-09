import { LitigationStage } from '@lib/litigation';
import {
  AdmissionOutcome,
  HearingBranchProbability,
  ProceduralStateProjection,
} from './types';

const OUTCOME_NEXT_STAGE: Record<AdmissionOutcome, LitigationStage> = {
  notice_issued: LitigationStage.NOTICE,
  dismissed: LitigationStage.CLOSED,
  stay_granted: LitigationStage.NOTICE,
  urgent_listing: LitigationStage.ADMISSION,
  defect_flagged: LitigationStage.DEFECTS,
};

const OUTCOME_RATIONALE: Record<AdmissionOutcome, string> = {
  notice_issued: 'Maintainability and prima facie strength justify calling for a response.',
  dismissed: 'Threshold defects or weak merits make admission unlikely.',
  stay_granted: 'Interim protection is probable because urgency and prima facie case align.',
  urgent_listing: 'The matter may remain at admission but receive accelerated listing.',
  defect_flagged: 'Procedural irregularity is significant enough to require correction before merits movement.',
};

export function getAdmissionOutcomeStage(outcome: AdmissionOutcome): LitigationStage {
  return OUTCOME_NEXT_STAGE[outcome];
}

export function createProceduralStateProjection(
  currentStage: LitigationStage,
  branches: HearingBranchProbability[]
): ProceduralStateProjection {
  const proceduralEntropy = branches.reduce((entropy, branch) => {
    if (branch.probability <= 0) return entropy;
    return entropy - branch.probability * Math.log2(branch.probability);
  }, 0);
  const recommendedOutcome = [...branches].sort((a, b) => b.probability - a.probability)[0]?.outcome ?? 'notice_issued';

  return {
    currentStage,
    possibleNextStages: branches,
    proceduralEntropy,
    recommendedOutcome,
  };
}

export function enrichBranch(
  outcome: AdmissionOutcome,
  probability: number
): HearingBranchProbability {
  return {
    outcome,
    probability,
    nextStage: OUTCOME_NEXT_STAGE[outcome],
    rationale: OUTCOME_RATIONALE[outcome],
  };
}
