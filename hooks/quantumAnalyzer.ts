/**
 * @file Quantum Analysis Service for the Defect Detector.
 * Applies probabilistic scoring to the AI's findings.
 */

import { DetectedDefect, DefectSeverity } from '@lib/ai-defect-detector/types';

const SEVERITY_WEIGHTS: Record<DefectSeverity, number> = {
  [DefectSeverity.LOW]: 0.1,
  [DefectSeverity.MEDIUM]: 0.3,
  [DefectSeverity.HIGH]: 0.7,
  [DefectSeverity.CRITICAL]: 1.0,
};

/**
 * Calculates the quantum-inspired procedural scores based on the defects found by the AI.
 * @param defects An array of defects detected by the AI.
 * @returns An object containing the procedural confidence and filing probability scores.
 */
export function calculateQuantumScores(
  defects: DetectedDefect[]
): { proceduralConfidence: number; filingProbability: number } {
  if (defects.length === 0) {
    return { proceduralConfidence: 1.0, filingProbability: 0.95 }; // High but not perfect
  }

  // Calculate a raw "defect weight" based on the severity and number of defects.
  const totalDefectWeight = defects.reduce((sum, defect) => {
    return sum + SEVERITY_WEIGHTS[defect.severity];
  }, 0);

  // Procedural confidence is inversely related to the total defect weight.
  // We use a non-linear function to make it more sensitive to high-severity defects.
  const proceduralConfidence = Math.max(0, 1 - Math.tanh(totalDefectWeight / 2));

  // Filing probability is the probability of being accepted without objections.
  // This is heavily penalized by any 'High' or 'Critical' defects.
  const hasMajorDefects = defects.some(d => d.severity === 'High' || d.severity === 'Critical');
  const filingProbability = hasMajorDefects ? proceduralConfidence * 0.1 : proceduralConfidence * 0.8;

  return { proceduralConfidence, filingProbability };
}