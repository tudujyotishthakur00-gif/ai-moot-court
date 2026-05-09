import { LitigationStage } from '@lib/litigation';
import {
  AdmissionDecisionOutput,
  AdmissionHearingInput,
  AdmissionOutcome,
  HearingBranchProbability,
} from './types';
import {
  calculateDynamicProceduralWeights,
  calculateQuantumLegalBalance,
  simulateHearingBranches,
} from './probabilitySimulator';
import { createProceduralStateProjection } from './proceduralStateEngine';

const clamp = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

const OUTCOME_OBSERVATION: Record<AdmissionOutcome, string> = {
  notice_issued: 'The matter crosses the admission threshold; notice may issue for a focused response.',
  dismissed: 'The petition is vulnerable at admission because threshold maintainability or prima facie strength is weak.',
  stay_granted: 'A protective interim order is plausible because urgency and prima facie case are pulling together.',
  urgent_listing: 'The court is likely to prioritize listing without finally resolving the admission question today.',
  defect_flagged: 'The court is likely to require procedural correction before substantive admission movement.',
};

function createFlags(input: AdmissionHearingInput, topBranch: HearingBranchProbability): string[] {
  const flags: string[] = [];

  if (clamp(input.maintainability) < 0.45) flags.push('Maintainability risk is material.');
  if (clamp(input.urgency) > 0.72) flags.push('Urgency signal is high.');
  if (clamp(input.primaFacieCase) < 0.45) flags.push('Prima facie case is weak for admission.');
  if (clamp(input.interimRelief) > 0.65) flags.push('Interim relief request materially affects balancing.');
  if (clamp(input.proceduralDefects) > 0.5) flags.push('Procedural defects may dominate the admission hearing.');
  if ((input.recordCompleteness ?? 0.6) < 0.45) flags.push('Record completeness is low.');
  if (topBranch.outcome === 'dismissed') flags.push('Highest-probability branch is terminal.');

  return flags;
}

function createJudicialObservations(
  input: AdmissionHearingInput,
  branches: HearingBranchProbability[]
): string[] {
  const topBranches = branches.slice(0, 3);
  const observations = topBranches.map((branch) => OUTCOME_OBSERVATION[branch.outcome]);

  if (clamp(input.maintainability) < 0.5) {
    observations.push('Counsel should address jurisdiction, limitation, and locus before pressing merits.');
  }

  if (clamp(input.interimRelief) > 0.6 && clamp(input.urgency) > 0.6) {
    observations.push('The bench will likely ask why ordinary notice would not adequately protect the petitioner.');
  }

  if (clamp(input.proceduralDefects) > 0.55) {
    observations.push('Registry-style objections may be treated as judicially relevant at admission.');
  }

  return [...new Set(observations)];
}

export function analyzeAdmissionHearing(input: AdmissionHearingInput): AdmissionDecisionOutput {
  const currentStage = input.currentStage ?? LitigationStage.ADMISSION;
  const dynamicWeights = calculateDynamicProceduralWeights(input);
  const quantumBalance = calculateQuantumLegalBalance(input, dynamicWeights);
  const branches = simulateHearingBranches(input, dynamicWeights, quantumBalance);
  const proceduralState = createProceduralStateProjection(currentStage, branches);
  const topBranch = branches[0];

  return {
    outcome: topBranch.outcome,
    confidence: topBranch.probability,
    branches,
    dynamicWeights,
    quantumBalance,
    proceduralState,
    judicialObservations: createJudicialObservations(input, branches),
    flags: createFlags(input, topBranch),
  };
}
