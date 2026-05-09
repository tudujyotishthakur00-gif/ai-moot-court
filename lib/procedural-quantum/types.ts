import { LitigationStage } from '@lib/litigation';

export interface TimelineEvent {
  id: string;
  caseId: string;
  stage: LitigationStage;
  title: string;
  description: string;
  timestamp: Date;
  proceduralEntropyScore: number;
  quantumWeight: number;
}

export interface ProceduralPath {
  path: TimelineEvent[];
  overallProbability: number;
}
