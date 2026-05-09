import { VALID_TRANSITIONS, LitigationStage } from '@lib/litigation';
import { CourtDocument, PossibilityNode } from './types';

export function generateSemanticVector(text: string, dimensions = 8): number[] {
  const vector = Array.from({ length: dimensions }, () => 0);
  for (let index = 0; index < text.length; index += 1) {
    vector[index % dimensions] += text.charCodeAt(index) / 255;
  }
  const magnitude = Math.hypot(...vector) || 1;
  return vector.map((value) => value / magnitude);
}

export function calculateEntanglement(a: number[], b: number[]): number {
  const length = Math.min(a.length, b.length);
  let dot = 0;
  for (let index = 0; index < length; index += 1) {
    dot += a[index] * b[index];
  }
  return Math.max(0, Math.min(1, dot));
}

export function buildEntanglementGraph(documents: CourtDocument[]): Record<string, Record<string, number>> {
  return documents.reduce<Record<string, Record<string, number>>>((graph, document) => {
    graph[document.id] = {};
    for (const other of documents) {
      if (other.id !== document.id) {
        graph[document.id][other.id] = calculateEntanglement(document.semanticVector, other.semanticVector);
      }
    }
    return graph;
  }, {});
}

export function buildPossibilityTree(stage: LitigationStage, depth = 2): PossibilityNode {
  const nextStages = VALID_TRANSITIONS[stage] ?? [];
  const probability = nextStages.length > 0 ? 1 / nextStages.length : 0;

  return {
    stage,
    probability: 1,
    children:
      depth <= 0
        ? []
        : nextStages.map((nextStage) => ({
            ...buildPossibilityTree(nextStage, depth - 1),
            probability,
          })),
  };
}
