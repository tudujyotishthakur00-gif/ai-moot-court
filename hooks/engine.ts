/**
 * @file Implements the Quantum Branch Evaluator for the refiling workflow.
 * This engine generates and scores potential correction pathways.
 */

import { DefectSeverity } from '@lib/ai-defect-detector';
import { FilingDefectType, ScrutinyObjection } from '@lib/registry-scrutiny';
import { CorrectionAction, CorrectionPathway, RefilingOutcome } from '@lib/refiling-workflow/types';
export { calculateProceduralEntropy, createMockTimelineEvent, getProbabilisticNextStates } from '@lib/procedural-quantum/engine';

// This map provides a default severity for procedural defects found by the non-AI scrutiny engine.
const PROCEDURAL_DEFECT_SEVERITY_MAP: Record<FilingDefectType, DefectSeverity> = {
  [FilingDefectType.MISSING_AFFIDAVIT]: DefectSeverity.HIGH,
  [FilingDefectType.JURISDICTION_DEFECT]: DefectSeverity.CRITICAL,
  [FilingDefectType.LIMITATION_ISSUE]: DefectSeverity.CRITICAL,
  [FilingDefectType.IMPROPER_FORMATTING]: DefectSeverity.LOW,
  [FilingDefectType.MISSING_ANNEXURES]: DefectSeverity.MEDIUM,
  [FilingDefectType.PROCEDURAL_INCONSISTENCY]: DefectSeverity.HIGH,
};

/**
 * Generates a set of plausible correction pathways for a list of defects.
 * @param defects The list of defects to address.
 * @returns An array of possible CorrectionPathways.
 */
export function generateCorrectionPathways(defects: ScrutinyObjection[]): CorrectionPathway[] {
  if (defects.length === 0) return [];

  const pathways: CorrectionPathway[] = [];

  // Pathway 1: Fix everything (ideal scenario)
  const fixAllActions: CorrectionAction[] = defects.map((defect) => ({
    defectToAddress: defect.defectType,
    actionTaken: `Corrected defect: ${defect.defectType}`,
    correctionQuality: 0.95, // Assume a high-quality correction
  }));
  pathways.push({ pathwayId: 'fix-all', actions: fixAllActions });

  // Pathway 2: Fix only High and Critical defects
  const fixHighSeverityActions: CorrectionAction[] = defects
    .filter((d) => [DefectSeverity.HIGH, DefectSeverity.CRITICAL].includes(PROCEDURAL_DEFECT_SEVERITY_MAP[d.defectType]))
    .map((defect) => ({
      defectToAddress: defect.defectType,
      actionTaken: `Corrected high-severity defect: ${defect.defectType}`,
      correctionQuality: 0.9,
    }));

  if (fixHighSeverityActions.length > 0 && fixHighSeverityActions.length < defects.length) {
    pathways.push({ pathwayId: 'fix-high-severity', actions: fixHighSeverityActions });
  }

  // Pathway 3: Fix only the single most severe defect
  const mostSevereDefect = defects.sort((a, b) => {
    const severityA = Object.values(DefectSeverity).indexOf(PROCEDURAL_DEFECT_SEVERITY_MAP[a.defectType]);
    const severityB = Object.values(DefectSeverity).indexOf(PROCEDURAL_DEFECT_SEVERITY_MAP[b.defectType]);
    return severityB - severityA;
  })[0];

  if (mostSevereDefect && defects.length > 1) {
    pathways.push({
      pathwayId: `fix-only-${mostSevereDefect.defectType}`,
      actions: [
        {
          defectToAddress: mostSevereDefect.defectType,
          actionTaken: `Focused correction on primary defect: ${mostSevereDefect.defectType}`,
          correctionQuality: 0.98,
        },
      ],
    });
  }

  return pathways;
}

/**
 * Simulates the parallel outcomes of different refiling pathways.
 * @param originalDefects The list of defects from the initial filing.
 * @returns An array of predicted outcomes for different correction strategies.
 */
export function simulateParallelOutcomes(originalDefects: ScrutinyObjection[]): RefilingOutcome[] {
  const pathways = generateCorrectionPathways(originalDefects);

  return pathways
    .map((pathway) => {
      const addressedDefects = new Set(pathway.actions.map((a) => a.defectToAddress));
      let remainingDefectWeight = 0;

      for (const defect of originalDefects) {
        if (!addressedDefects.has(defect.defectType)) {
          remainingDefectWeight += 1; // Unaddressed defect adds full weight.
        }
      }

      // Quantum-inspired Entanglement: Fixing a CRITICAL defect provides a "leniency bonus".
      const fixedCritical = pathway.actions.some((a) => PROCEDURAL_DEFECT_SEVERITY_MAP[a.defectToAddress] === DefectSeverity.CRITICAL);
      const leniencyBonus = fixedCritical ? 0.15 : 0;
      const acceptanceProbability = Math.min(1, (1 - remainingDefectWeight / originalDefects.length) + leniencyBonus);

      return {
        pathway,
        acceptanceProbability,
        predictedRemainingDefects: originalDefects.length - addressedDefects.size,
        versionEntanglementScore: addressedDefects.size / originalDefects.length,
      };
    })
    .sort((a, b) => b.acceptanceProbability - a.acceptanceProbability);
}
