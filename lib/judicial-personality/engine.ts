import { VALID_TRANSITIONS } from '@lib/litigation';
import {
  AdaptiveHearingBehavior,
  CourtroomInteractionGraph,
  CourtroomInteractionState,
  HearingOutcomePrediction,
  JudicialBehavior,
  JudicialObservation,
  JudicialObservationType,
  JudicialReasoningState,
  ProceduralTendency,
} from './types';

type EntropyAnalysis = NonNullable<JudicialObservation['proceduralEntropyAnalysis']>;
type ObservationDistribution = Record<JudicialObservationType, number>;

const OBSERVATION_TYPES: JudicialObservationType[] = [
  'ProceduralQuestion',
  'ConstitutionalProbe',
  'FactualClarification',
  'CommercialClarification',
  'TimelineControl',
  'ExpressionOfImpatience',
  'Affirmation',
];

const OBSERVATION_TEXT: Record<JudicialObservationType, string> = {
  ProceduralQuestion: 'Counsel, before we go further, satisfy the court on maintainability and procedural posture.',
  ConstitutionalProbe: 'How does your submission preserve the constitutional balance between individual rights and state power?',
  FactualClarification: 'The bench needs a cleaner account of the record. Where exactly is that fact established?',
  CommercialClarification: 'Take the court to the transaction mechanics and the commercial consequence of the clause you rely on.',
  TimelineControl: 'Counsel, compress the chronology and identify the next procedural step you seek from this court.',
  ExpressionOfImpatience: 'You have made that point. Move to the decisive submission now.',
  Affirmation: 'The court has your point. Proceed to the next issue.',
};

const clamp = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

const normalize = <T extends string>(weights: Record<T, number>): Record<T, number> => {
  const sanitized = Object.fromEntries(
    Object.entries(weights).map(([key, value]) => [key, Math.max(0.001, Number(value))])
  ) as Record<T, number>;
  const total = (Object.values(sanitized) as number[]).reduce((sum, value) => sum + value, 0);
  return Object.fromEntries(Object.entries(sanitized).map(([key, value]) => [key, Number(value) / total])) as Record<T, number>;
};

const entropyOf = (probabilities: number[]) =>
  probabilities.reduce((entropy, probability) => probability <= 0 ? entropy : entropy - probability * Math.log2(probability), 0);

const signal = (state: CourtroomInteractionState, key: keyof CourtroomInteractionState, fallback = 0) => {
  const value = state[key];
  return typeof value === 'number' ? clamp(value) : fallback;
};

export function analyzeProceduralEntropy(interactionState: CourtroomInteractionState): EntropyAnalysis {
  const nextStages = VALID_TRANSITIONS[interactionState.litigationStage] ?? [];
  const stageEntropy = nextStages.length <= 1 ? 0 : entropyOf(nextStages.map(() => 1 / nextStages.length));
  const computedEntropy = nextStages.length <= 1 ? 0 : stageEntropy / Math.log2(nextStages.length);
  const suppliedEntropy = clamp(interactionState.proceduralEntropy);
  const volatility = clamp(
    suppliedEntropy * 0.45 +
      computedEntropy * 0.3 +
      signal(interactionState, 'objectionDensity') * 0.15 +
      signal(interactionState, 'judgeQuestionPressure') * 0.1
  );

  return {
    suppliedEntropy,
    computedEntropy: clamp(computedEntropy),
    blendedEntropy: clamp(suppliedEntropy * 0.55 + computedEntropy * 0.45),
    volatility,
  };
}

export function calculateDynamicBehavior(
  baseBehavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): JudicialBehavior {
  const entropy = analyzeProceduralEntropy(interactionState);
  const metrics = interactionState.argumentMetrics;

  // Create a composite argument quality score from detailed metrics
  let compositeQuality = 0.5; // Default if no metrics
  if (metrics) {
    compositeQuality =
      metrics.clarity * 0.25 +
      metrics.structuralCoherence * 0.2 +
      metrics.precedentEntanglement * 0.1 +
      metrics.constitutionalDepth * 0.1 +
      metrics.respectfulLanguage * 0.2 +
      metrics.conciseness * 0.15;
  }
  const argumentQuality = clamp(compositeQuality);

  // Create a specific penalty for poor tone or disrespect
  const decorumPenalty = metrics ? (1 - metrics.emotionalTone) * 0.1 + (1 - metrics.respectfulLanguage) * 0.15 : 0;

  const timeFactor = clamp(interactionState.timeElapsedSeconds / 900);

  return {
    proceduralFocus: clamp(baseBehavior.proceduralFocus + entropy.blendedEntropy * 0.32 + signal(interactionState, 'objectionDensity') * 0.12),
    constitutionalFocus: clamp(baseBehavior.constitutionalFocus + signal(interactionState, 'constitutionalSalience') * 0.34 + signal(interactionState, 'precedentComplexity') * 0.08),
    evidentiaryFocus: clamp(baseBehavior.evidentiaryFocus + signal(interactionState, 'evidenceConflict') * 0.34 + (1 - argumentQuality) * 0.08),
    commercialFocus: clamp(baseBehavior.commercialFocus + signal(interactionState, 'commercialComplexity') * 0.36 + signal(interactionState, 'precedentComplexity') * 0.08),
    patience: clamp(baseBehavior.patience +
      (argumentQuality - 0.5) * 0.22 +
      (signal(interactionState, 'counselResponsiveness', argumentQuality) - 0.5) * 0.14 -
      timeFactor * baseBehavior.delaySensitivity * 0.38 -
      entropy.volatility * 0.12 -
      decorumPenalty),
    skepticism: clamp(
      baseBehavior.skepticism -
        (argumentQuality - 0.5) * 0.18 +
        signal(interactionState, 'evidenceConflict') * 0.18 +
        signal(interactionState, 'objectionDensity') * 0.12 +
        entropy.volatility * 0.08
    ),
    delaySensitivity: clamp(baseBehavior.delaySensitivity + timeFactor * 0.2 + entropy.volatility * 0.1),
    interventionRate: clamp(baseBehavior.interventionRate + (1 - argumentQuality) * 0.16 + entropy.volatility * 0.14),
    ideologicalAlignment: baseBehavior.ideologicalAlignment,
    refereeTendency: clamp(baseBehavior.refereeTendency + (1 - argumentQuality) * 0.1),
  };
}

export function calculateObservationDistribution(
  behavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): ObservationDistribution {
  const entropy = analyzeProceduralEntropy(interactionState);
  const metrics = interactionState.argumentMetrics;

  // Create a composite argument quality score from detailed metrics
  let compositeQuality = 0.5; // Default if no metrics
  if (metrics) {
    compositeQuality =
      metrics.clarity * 0.25 +
      metrics.structuralCoherence * 0.2 +
      metrics.respectfulLanguage * 0.25 +
      metrics.conciseness * 0.3;
  }
  const argumentQuality = clamp(compositeQuality);

  return normalize<JudicialObservationType>({
    ProceduralQuestion: behavior.proceduralFocus * (1 + entropy.blendedEntropy) + behavior.skepticism * 0.2,
    ConstitutionalProbe: behavior.constitutionalFocus * (1 + signal(interactionState, 'constitutionalSalience') * 0.8),
    FactualClarification: behavior.evidentiaryFocus * (behavior.skepticism + signal(interactionState, 'evidenceConflict') * 0.7),
    CommercialClarification: behavior.commercialFocus * (0.65 + signal(interactionState, 'commercialComplexity')),
    TimelineControl: behavior.delaySensitivity * (0.45 + entropy.volatility) + (1 - behavior.patience) * 0.3,
    ExpressionOfImpatience: (1 - behavior.patience) * behavior.interventionRate * (0.8 + (1 - argumentQuality) * 0.4),
    Affirmation: behavior.patience * (1 - behavior.skepticism) * (0.8 + argumentQuality * 0.5),
  });
}

export function buildCourtroomInteractionGraph(
  behavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): CourtroomInteractionGraph {
  const entropy = analyzeProceduralEntropy(interactionState);
  const nodes = [
    { id: 'counsel-argument', actor: 'counsel' as const, label: 'Counsel argument', activation: clamp(interactionState.argumentQuality) },
    { id: 'bench-personality', actor: 'bench' as const, label: 'Judicial temperament', activation: behavior.interventionRate },
    { id: 'procedure', actor: 'procedure' as const, label: 'Procedural posture', activation: entropy.blendedEntropy },
    { id: 'record', actor: 'record' as const, label: 'Record pressure', activation: signal(interactionState, 'evidenceConflict') },
  ];
  const edges = [
    { from: 'counsel-argument', to: 'bench-personality', weight: clamp(1 - Math.abs(interactionState.argumentQuality - behavior.skepticism)), entanglement: 'clarifies' as const },
    { from: 'procedure', to: 'bench-personality', weight: clamp(entropy.volatility + behavior.proceduralFocus * 0.3), entanglement: 'destabilizes' as const },
    { from: 'record', to: 'bench-personality', weight: clamp(signal(interactionState, 'evidenceConflict') + behavior.evidentiaryFocus * 0.25), entanglement: 'challenges' as const },
  ];

  return {
    nodes,
    edges,
    entanglementScore: clamp(edges.reduce((sum, edge) => sum + edge.weight, 0) / edges.length),
  };
}

export function deriveReasoningState(
  behavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): JudicialReasoningState {
  const stateVector = calculateObservationDistribution(behavior, interactionState);
  const dominant = [...OBSERVATION_TYPES].sort((a, b) => stateVector[b] - stateVector[a])[0];
  const modeByObservation: Record<JudicialObservationType, JudicialReasoningState['mode']> = {
    ProceduralQuestion: 'ProceduralGatekeeping',
    ConstitutionalProbe: 'RightsCalibration',
    FactualClarification: 'EvidenceTesting',
    CommercialClarification: 'CommercialRiskMapping',
    TimelineControl: 'DocketControl',
    ExpressionOfImpatience: 'DocketControl',
    Affirmation: 'BalancedDeliberation',
  };

  return {
    mode: modeByObservation[dominant],
    coherence: clamp(1 - entropyOf(Object.values(stateVector)) / 4),
    entropy: analyzeProceduralEntropy(interactionState).blendedEntropy,
    dominantSignals: [dominant.replace(/([A-Z])/g, ' $1').trim().toLowerCase()],
    stateVector,
  };
}

export function generateProceduralTendencies(
  behavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): ProceduralTendency[] {
  return [
    { tendency: 'Demand procedural foundation before merits', probability: clamp(behavior.proceduralFocus * 0.72), trigger: 'Maintainability, limitation, jurisdiction, or procedural posture.' },
    { tendency: 'Interrupt to compress repetitive submissions', probability: clamp(behavior.delaySensitivity * 0.62 + (1 - behavior.patience) * 0.3), trigger: 'Elapsed time rises without new legal movement.' },
    { tendency: 'Probe evidentiary support for asserted facts', probability: clamp(behavior.evidentiaryFocus * 0.64 + signal(interactionState, 'evidenceConflict') * 0.28), trigger: 'Record conflict or unsupported chronology.' },
  ].sort((a, b) => b.probability - a.probability);
}

export function predictAdaptiveHearingBehavior(
  behavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): AdaptiveHearingBehavior {
  const entropy = analyzeProceduralEntropy(interactionState);
  return {
    interventionLikelihood: clamp(behavior.interventionRate * 0.48 + behavior.skepticism * 0.2 + entropy.volatility * 0.18),
    patienceWindowSeconds: Math.max(30, Math.round(90 + behavior.patience * 540 - behavior.delaySensitivity * 120)),
    likelyTone: behavior.patience < 0.28 ? 'compressed' : behavior.skepticism > 0.72 ? 'skeptical' : behavior.proceduralFocus > 0.74 ? 'corrective' : 'probing',
    nextBestCounselMove: 'Answer the threshold issue directly and anchor it in the record.',
  };
}

export function predictHearingOutcomes(
  behavior: JudicialBehavior,
  interactionState: CourtroomInteractionState
): HearingOutcomePrediction[] {
  const entropy = analyzeProceduralEntropy(interactionState);
  const probabilities = normalize({
    argument_advances: interactionState.argumentQuality * behavior.patience,
    bench_demands_authority: behavior.constitutionalFocus * signal(interactionState, 'precedentComplexity') + behavior.skepticism * 0.2,
    bench_tests_record: behavior.evidentiaryFocus * (signal(interactionState, 'evidenceConflict') + behavior.skepticism * 0.35),
    procedural_detour: behavior.proceduralFocus * entropy.blendedEntropy,
    time_compressed: behavior.delaySensitivity * (1 - behavior.patience),
    orders_reserved: behavior.skepticism * entropy.volatility,
  });
  return [
    { outcome: 'argument_advances' as const, probability: probabilities.argument_advances, rationale: 'Counsel quality and judicial patience allow movement.' },
    { outcome: 'bench_demands_authority' as const, probability: probabilities.bench_demands_authority, rationale: 'The bench may ask for authority.' },
    { outcome: 'bench_tests_record' as const, probability: probabilities.bench_tests_record, rationale: 'The record may become central.' },
    { outcome: 'procedural_detour' as const, probability: probabilities.procedural_detour, rationale: 'Procedure may pull the hearing away from merits.' },
    { outcome: 'time_compressed' as const, probability: probabilities.time_compressed, rationale: 'Delay pressure may shorten submissions.' },
    { outcome: 'orders_reserved' as const, probability: probabilities.orders_reserved, rationale: 'Uncertainty may lead to reservation.' },
  ].sort((a, b) => b.probability - a.probability);
}

export function generateProbabilisticObservation(
  dynamicBehavior: JudicialBehavior,
  interactionState: CourtroomInteractionState,
  random: () => number = Math.random
): JudicialObservation {
  const distribution = calculateObservationDistribution(dynamicBehavior, interactionState);
  const threshold = random();
  let cumulative = 0;
  let observationType: JudicialObservationType = 'FactualClarification';
  for (const type of OBSERVATION_TYPES) {
    cumulative += distribution[type];
    if (threshold <= cumulative) {
      observationType = type;
      break;
    }
  }

  return {
    observationType,
    text: OBSERVATION_TEXT[observationType],
    behavioralState: dynamicBehavior,
    reasoningState: deriveReasoningState(dynamicBehavior, interactionState),
    courtroomInteractionGraph: buildCourtroomInteractionGraph(dynamicBehavior, interactionState),
    proceduralEntropyAnalysis: analyzeProceduralEntropy(interactionState),
    oralObservations: [OBSERVATION_TEXT[observationType]],
    proceduralTendencies: generateProceduralTendencies(dynamicBehavior, interactionState),
    adaptiveHearingBehavior: predictAdaptiveHearingBehavior(dynamicBehavior, interactionState),
    hearingPredictions: predictHearingOutcomes(dynamicBehavior, interactionState),
  };
}
