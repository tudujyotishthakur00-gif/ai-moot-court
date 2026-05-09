import { LitigationStage } from '@lib/litigation';
import { buildEntanglementGraph, buildPossibilityTree, generateSemanticVector } from './quantumContextProcessor';
import { CourtFileState, Pleading, PleadingInput } from './types';

export class QuantumCourtFile {
  private state: CourtFileState;

  constructor(caseId: string) {
    this.state = {
      caseId,
      pleadings: [],
      quantumState: {
        currentStage: LitigationStage.DRAFTING,
        contextEntanglementGraph: {},
        proceduralPossibilityTree: buildPossibilityTree(LitigationStage.DRAFTING),
      },
    };
  }

  public addPleading(input: PleadingInput): Pleading {
    const pleading: Pleading = {
      ...input,
      id: `${input.caseId}-${this.state.pleadings.length + 1}`,
      semanticVector: generateSemanticVector(`${input.title}\n${input.content}`),
    };

    this.state.pleadings = [...this.state.pleadings, pleading];
    this.refreshQuantumState();
    return pleading;
  }

  public advanceStage(stage: LitigationStage): void {
    this.state.quantumState.currentStage = stage;
    this.refreshQuantumState();
  }

  public getFileState(): CourtFileState {
    return this.state;
  }

  private refreshQuantumState(): void {
    this.state.quantumState = {
      currentStage: this.state.quantumState.currentStage,
      contextEntanglementGraph: buildEntanglementGraph(this.state.pleadings),
      proceduralPossibilityTree: buildPossibilityTree(this.state.quantumState.currentStage),
    };
  }
}
