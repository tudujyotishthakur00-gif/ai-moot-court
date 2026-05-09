import type { ArgumentEvaluationMetrics } from './types';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export class ArgumentEvaluator {
  evaluate(argumentText: string): ArgumentEvaluationMetrics {
    const text = argumentText.toLowerCase();
    const wordCount = text.split(/\s+/).length;

    // Clarity: Penalize very short or very long arguments. Ideal is ~100 words.
    const clarity = 1 - Math.abs(wordCount - 100) / 100;

    // Structural Coherence: Look for transition words.
    const structureWords = ['firstly', 'secondly', 'furthermore', 'in conclusion', 'therefore'];
    const structureScore = structureWords.filter((word) => text.includes(word)).length / structureWords.length;

    // Precedent Entanglement: Look for case citations (e.g., "in X v. Y").
    const precedentRegex = /in\s+([a-z\s.]+)\s+v\.\s+([a-z\s.]+)/g;
    const precedentCount = (text.match(precedentRegex) || []).length;
    const precedentEntanglement = Math.min(precedentCount / 2, 1);

    // Constitutional Depth: Look for references to articles.
    const constitutionalWords = ['article 14', 'article 19', 'article 21', 'constitution', 'fundamental right'];
    const constitutionalScore = constitutionalWords.filter((word) => text.includes(word)).length / constitutionalWords.length;

    return {
      clarity: clamp(clarity),
      structuralCoherence: clamp(structureScore * 1.5),
      precedentEntanglement: clamp(precedentEntanglement),
      constitutionalDepth: clamp(constitutionalScore * 1.2),
    };
  }
}