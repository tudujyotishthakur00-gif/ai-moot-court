import { LitigationStage } from '@lib/litigation';

export { LitigationStage };

export interface CourtDocument {
  id: string;
  caseId: string;
  title: string;
  filedBy: string;
  timestamp: Date;
  content: string;
  semanticVector: number[];
}

export interface PleadingInput {
  caseId: string;
  title: string;
  filedBy: string;
  timestamp: Date;
  type: string;
  content: string;
}

export interface Pleading extends CourtDocument {
  type: string;
}

export interface PossibilityNode {
  stage: LitigationStage;
  probability: number;
  children: PossibilityNode[];
}

export interface QuantumProceduralState {
  currentStage: LitigationStage;
  contextEntanglementGraph: Record<string, Record<string, number>>;
  proceduralPossibilityTree: PossibilityNode;
}

export interface CourtFileState {
  caseId: string;
  pleadings: Pleading[];
  quantumState: QuantumProceduralState;
}
