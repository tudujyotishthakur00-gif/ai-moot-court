import {
  CourtroomEventType,
  CourtroomSimulationInput,
  InteractionProbabilityState,
  ParallelCourtroomBranch,
  RealtimeCourtroomEvent,
} from './types';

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

const getArgumentComplexity = (argument = '') => {
  const words = argument.trim().split(/\s+/).filter(Boolean);
  const legalSignals = ['article', 'precedent', 'jurisdiction', 'maintainability', 'relief', 'record', 'proportionality'];
  const signalHits = legalSignals.filter((signal) => argument.toLowerCase().includes(signal)).length;

  return clamp(words.length / 120 + signalHits / legalSignals.length);
};

export function calculateInteractionProbabilities(input: CourtroomSimulationInput): InteractionProbabilityState {
  const complexity = getArgumentComplexity(input.latestArgument);
  const transcriptDensity = clamp(input.transcript.length / 18);
  const elapsedPressure = clamp(input.elapsedSeconds / 600);
  const judgeResponses = input.transcript.filter((entry) => entry.speaker === 'Judge').length;
  const studentResponses = input.transcript.filter((entry) => entry.speaker === 'Student').length;
  const benchHeat = clamp(judgeResponses / Math.max(1, studentResponses + judgeResponses));
  const streamingDampener = input.streamingActive ? 0.18 : 0;

  return {
    judicialInterruption: clamp(0.18 + complexity * 0.28 + elapsedPressure * 0.18 + benchHeat * 0.22 - streamingDampener),
    objection: clamp(0.12 + complexity * 0.16 + transcriptDensity * 0.18 + elapsedPressure * 0.08),
    oralArgumentMomentum: clamp(0.62 + complexity * 0.12 - benchHeat * 0.18 - streamingDampener),
    proceduralPressure: clamp(0.18 + elapsedPressure * 0.42 + transcriptDensity * 0.22 + benchHeat * 0.14),
    clarificationNeed: clamp(0.2 + complexity * 0.25 + transcriptDensity * 0.18),
    benchDirection: clamp(0.14 + benchHeat * 0.24 + elapsedPressure * 0.18 + input.bench.length * 0.03),
  };
}

export function exploreParallelCourtroomBranches(
  probabilities: InteractionProbabilityState
): ParallelCourtroomBranch[] {
  const branches: ParallelCourtroomBranch[] = [
    {
      id: 'branch-interrupt',
      label: 'Bench interrupts',
      probability: probabilities.judicialInterruption,
      nextEventType: 'judicial_interruption',
      proceduralEffect: 'compresses',
    },
    {
      id: 'branch-objection',
      label: 'Opponent objects',
      probability: probabilities.objection,
      nextEventType: 'objection',
      proceduralEffect: 'contests',
    },
    {
      id: 'branch-argument',
      label: 'Argument continues',
      probability: probabilities.oralArgumentMomentum,
      nextEventType: 'oral_argument',
      proceduralEffect: 'deepens',
    },
    {
      id: 'branch-pressure',
      label: 'Procedure tightens',
      probability: probabilities.proceduralPressure,
      nextEventType: 'procedural_pressure',
      proceduralEffect: 'accelerates',
    },
    {
      id: 'branch-direction',
      label: 'Bench directs issue',
      probability: probabilities.benchDirection,
      nextEventType: 'bench_direction',
      proceduralEffect: 'stabilizes',
    },
  ];
  const normalized = normalize(Object.fromEntries(branches.map((branch) => [branch.id, branch.probability])));

  return branches
    .map((branch) => ({ ...branch, probability: normalized[branch.id] }))
    .sort((a, b) => b.probability - a.probability);
}

export function selectQuantumRoute(
  branches: ParallelCourtroomBranch[],
  random: () => number = Math.random
): ParallelCourtroomBranch {
  const threshold = random();
  let cumulative = 0;

  for (const branch of branches) {
    cumulative += branch.probability;
    if (threshold <= cumulative) return branch;
  }

  return branches[0];
}

export function createRealtimeCourtroomEvent(
  input: CourtroomSimulationInput,
  branch: ParallelCourtroomBranch,
  sequence: number
): RealtimeCourtroomEvent {
  const activeJudge = input.bench[sequence % Math.max(1, input.bench.length)]?.name ?? 'Bench';
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const messages: Record<CourtroomEventType, string> = {
    judicial_interruption: `${activeJudge}: Counsel, pause there and answer the point directly.`,
    objection: `Opposing counsel objects to the framing of the submission.`,
    oral_argument: `${input.selectedSide} counsel develops the next limb of the oral argument.`,
    procedural_pressure: `The court signals that time and procedural posture are narrowing the hearing.`,
    clarification: `${activeJudge}: Clarify where this appears in the record.`,
    timeline_shift: `The hearing timeline shifts toward the next procedural decision point.`,
    bench_direction: `${activeJudge}: Confine the next submission to the decisive issue.`,
  };

  const sourceByType: Record<CourtroomEventType, RealtimeCourtroomEvent['source']> = {
    judicial_interruption: 'judge',
    objection: 'opponent',
    oral_argument: 'counsel',
    procedural_pressure: 'procedure',
    clarification: 'judge',
    timeline_shift: 'clerk',
    bench_direction: 'judge',
  };

  const targetByType: Record<CourtroomEventType, RealtimeCourtroomEvent['target']> = {
    judicial_interruption: 'counsel',
    objection: 'judge',
    oral_argument: 'judge',
    procedural_pressure: 'counsel',
    clarification: 'counsel',
    timeline_shift: 'procedure',
    bench_direction: 'counsel',
  };

  const routeByType: Record<CourtroomEventType, RealtimeCourtroomEvent['route']> = {
    judicial_interruption: 'judge_to_counsel',
    objection: 'opponent_to_bench',
    oral_argument: 'counsel_to_record',
    procedural_pressure: 'procedure_to_all',
    clarification: 'judge_to_counsel',
    timeline_shift: 'clerk_to_bench',
    bench_direction: 'judge_to_counsel',
  };

  return {
    id: `courtroom-event-${Date.now()}-${sequence}`,
    timestamp,
    type: branch.nextEventType,
    source: sourceByType[branch.nextEventType],
    target: targetByType[branch.nextEventType],
    route: routeByType[branch.nextEventType],
    intensity: clamp(branch.probability * 1.35),
    probability: branch.probability,
    message: messages[branch.nextEventType],
  };
}
