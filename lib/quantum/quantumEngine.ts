export interface QuantumEvaluationInput {
  argument: string;
  transcriptLength: number;
  judgeId?: string;
}

export interface QuantumEvaluationMetrics {
  clarityBoost: number;
  structureBoost: number;
  precedentBoost: number;
  presenceBoost: number;
  efficiencyMultiplier: number;
}

/**
 * Quantum-inspired processing engine stub for faster evaluation.
 * This module models a hybrid classical/quantum architecture so the app
 * can evolve toward a real quantum compute backend in the future.
 */
export function evaluateWithQuantumArchitecture(
  input: QuantumEvaluationInput
): QuantumEvaluationMetrics {
  const normalizedLength = Math.min(input.argument.length / 200, 1);
  const punctuationDensity = clamp(
    (countPunctuation(input.argument) / Math.max(input.argument.length, 1)) * 30,
    0,
    1
  );
  const termDiversity = clamp(getUniqueTermRatio(input.argument), 0, 1);
  const transcriptFactor = clamp(Math.min(input.transcriptLength / 20, 1), 0.5, 1.2);

  const clarityBoost = 1 + normalizedLength * 0.2 + punctuationDensity * 0.1;
  const structureBoost = 1 + termDiversity * 0.25 + transcriptFactor * 0.05;
  const precedentBoost = 1 + (input.argument.toLowerCase().includes('precedent') ? 0.25 : 0.1);
  const presenceBoost = 1 + Math.min(input.argument.length / 180, 0.2);
  const efficiencyMultiplier = 1 + Math.min(normalizedLength * 0.15 + termDiversity * 0.05, 0.22);

  return {
    clarityBoost,
    structureBoost,
    precedentBoost,
    presenceBoost,
    efficiencyMultiplier,
  };
}

function countPunctuation(text: string): number {
  return [...text].filter((char) => [',', ';', ':', '.', '?', '!'].includes(char)).length;
}

function getUniqueTermRatio(text: string): number {
  const terms = text
    .toLowerCase()
    .replace(/[\W_]+/g, ' ')
    .split(' ')
    .filter(Boolean);
  const uniqueCount = new Set(terms).size;
  return terms.length === 0 ? 0 : uniqueCount / terms.length;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
