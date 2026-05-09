import {
  AdmissionHearingInput,
  AdmissionOutcome,
  DynamicProceduralWeights,
  HearingBranchProbability,
  QuantumLegalBalance,
} from './types';
import { enrichBranch } from './proceduralStateEngine';

const OUTCOMES: AdmissionOutcome[] = [
  'notice_issued',
  'dismissed',
  'stay_granted',
  'urgent_listing',
  'defect_flagged',
];

const clamp = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

const normalize = <T extends string>(weights: Record<T, number>): Record<T, number> => {
  const sanitized = Object.fromEntries(
    Object.entries(weights).map(([key, value]) => [key, Math.max(0.001, Number(value))])
  ) as Record<T, number>;
  const total = (Object.values(sanitized) as number[]).reduce((sum, value) => sum + value, 0);

  return Object.fromEntries(
    Object.entries(sanitized).map(([key, value]) => [key, Number(value) / total])
  ) as Record<T, number>;
};

export function calculateDynamicProceduralWeights(input: AdmissionHearingInput): DynamicProceduralWeights {
  const strictness = clamp(input.judicialStrictness ?? 0.5);
  const docketPressure = clamp(input.docketPressure ?? 0.5);
  const defectSeverity = clamp(input.defectSeverity ?? input.proceduralDefects);
  const delayRisk = clamp(input.delayRisk ?? input.urgency);
  const publicInterest = clamp(input.publicInterest ?? 0.4);
  const prejudiceToRespondent = clamp(input.prejudiceToRespondent ?? 0.5);
  const hearingPressure = clamp((input.hearingMinutesElapsed ?? 0) / 30);
  const recordCompleteness = clamp(input.recordCompleteness ?? 0.6);

  return normalize({
    maintainability: 1.1 + strictness * 0.7 + defectSeverity * 0.3,
    urgency: 0.85 + delayRisk * 0.65 + publicInterest * 0.25 + docketPressure * 0.15,
    primaFacieCase: 1 + recordCompleteness * 0.35 + (input.citedAuthorities ?? 0) / 20,
    interimRelief: 0.8 + input.interimRelief * 0.45 + prejudiceToRespondent * 0.25 + delayRisk * 0.25,
    proceduralDefects: 0.9 + defectSeverity * 0.75 + strictness * 0.35 + hearingPressure * 0.2,
  });
}

export function calculateQuantumLegalBalance(
  input: AdmissionHearingInput,
  weights: DynamicProceduralWeights
): QuantumLegalBalance {
  const maintainability = clamp(input.maintainability);
  const urgency = clamp(input.urgency);
  const primaFacieCase = clamp(input.primaFacieCase);
  const interimRelief = clamp(input.interimRelief);
  const defects = clamp(input.proceduralDefects);
  const delayRisk = clamp(input.delayRisk ?? urgency);
  const publicInterest = clamp(input.publicInterest ?? 0.4);
  const prejudiceToRespondent = clamp(input.prejudiceToRespondent ?? 0.5);

  const protectionAmplitude = clamp(
    urgency * weights.urgency +
      primaFacieCase * weights.primaFacieCase +
      interimRelief * weights.interimRelief +
      publicInterest * 0.08 -
      prejudiceToRespondent * 0.08
  );
  const dismissalAmplitude = clamp(
    (1 - maintainability) * weights.maintainability +
      (1 - primaFacieCase) * weights.primaFacieCase +
      defects * weights.proceduralDefects * 0.75
  );
  const defectAmplitude = clamp(defects * weights.proceduralDefects + (1 - maintainability) * 0.18);
  const entropy = clamp(
    1 -
      Math.abs(protectionAmplitude - dismissalAmplitude) * 0.55 -
      Math.abs(defectAmplitude - dismissalAmplitude) * 0.2
  );
  const coherence = clamp(
    maintainability * 0.28 +
      primaFacieCase * 0.26 +
      (1 - defects) * 0.22 +
      urgency * 0.12 +
      delayRisk * 0.12
  );

  const weightedFactors = [
    { factor: 'maintainability' as const, score: weights.maintainability * Math.abs(maintainability - 0.5) },
    { factor: 'urgency' as const, score: weights.urgency * Math.abs(urgency - 0.5) },
    { factor: 'primaFacieCase' as const, score: weights.primaFacieCase * Math.abs(primaFacieCase - 0.5) },
    { factor: 'interimRelief' as const, score: weights.interimRelief * Math.abs(interimRelief - 0.5) },
    { factor: 'proceduralDefects' as const, score: weights.proceduralDefects * Math.abs(defects - 0.5) },
  ].sort((a, b) => b.score - a.score);

  const mode =
    defectAmplitude > 0.56
      ? 'defect_control'
      : protectionAmplitude > 0.56 && interimRelief > 0.55
        ? 'interim_protection'
        : urgency > 0.72 || publicInterest > 0.72
          ? 'rights_urgency'
          : dismissalAmplitude > 0.5
            ? 'procedural_screening'
            : 'merits_filter';

  return {
    mode,
    coherence,
    entropy,
    protectionAmplitude,
    dismissalAmplitude,
    defectAmplitude,
    dominantFactors: weightedFactors.slice(0, 3).map(({ factor }) => factor),
  };
}

export function simulateHearingBranches(
  input: AdmissionHearingInput,
  weights: DynamicProceduralWeights,
  balance: QuantumLegalBalance
): HearingBranchProbability[] {
  const maintainability = clamp(input.maintainability);
  const urgency = clamp(input.urgency);
  const primaFacieCase = clamp(input.primaFacieCase);
  const interimRelief = clamp(input.interimRelief);
  const defects = clamp(input.proceduralDefects);
  const delayRisk = clamp(input.delayRisk ?? urgency);
  const publicInterest = clamp(input.publicInterest ?? 0.4);
  const prejudiceToRespondent = clamp(input.prejudiceToRespondent ?? 0.5);
  const strictness = clamp(input.judicialStrictness ?? 0.5);
  const docketPressure = clamp(input.docketPressure ?? 0.5);

  const raw: Record<AdmissionOutcome, number> = {
    notice_issued:
      maintainability * weights.maintainability +
      primaFacieCase * weights.primaFacieCase +
      (1 - defects) * weights.proceduralDefects * 0.55,
    dismissed:
      (1 - maintainability) * weights.maintainability * (0.8 + strictness * 0.35) +
      (1 - primaFacieCase) * weights.primaFacieCase * 0.9 +
      defects * weights.proceduralDefects * 0.45,
    stay_granted:
      maintainability * primaFacieCase * interimRelief * weights.interimRelief * 1.4 +
      urgency * delayRisk * weights.urgency * 0.8 -
      prejudiceToRespondent * 0.2,
    urgent_listing:
      urgency * weights.urgency * (0.8 + publicInterest * 0.35) +
      delayRisk * 0.32 +
      docketPressure * 0.08 -
      defects * 0.12,
    defect_flagged:
      defects * weights.proceduralDefects * (0.95 + strictness * 0.3) +
      (1 - maintainability) * weights.maintainability * 0.25,
  };

  if (balance.mode === 'interim_protection') raw.stay_granted += balance.protectionAmplitude * 0.25;
  if (balance.mode === 'defect_control') raw.defect_flagged += balance.defectAmplitude * 0.25;
  if (balance.mode === 'procedural_screening') raw.dismissed += balance.dismissalAmplitude * 0.18;

  const probabilities = normalize(raw);
  return OUTCOMES.map((outcome) => enrichBranch(outcome, probabilities[outcome])).sort(
    (a, b) => b.probability - a.probability
  );
}
