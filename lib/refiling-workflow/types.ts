import { FilingDefectType, ScrutinyObjection } from '@lib/registry-scrutiny';

export interface CorrectionAction {
  defectToAddress: FilingDefectType;
  actionTaken: string;
  correctionQuality: number;
}

export interface CorrectionPathway {
  pathwayId: string;
  actions: CorrectionAction[];
}

export interface FilingVersion {
  version: number;
  timestamp: Date;
  defectsFound: ScrutinyObjection[];
  correctionPathway?: CorrectionPathway;
}

export interface RefilingOutcome {
  pathway: CorrectionPathway;
  acceptanceProbability: number;
  predictedRemainingDefects: number;
  versionEntanglementScore: number;
}

export interface FilingEvolutionGraph {
  filingId: string;
  versions: FilingVersion[];
  predictedOutcomes: RefilingOutcome[];
}
