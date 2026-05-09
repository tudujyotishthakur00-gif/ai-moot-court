import {
  CourtroomSimulationInput,
  HearingStateSnapshot,
  RealtimeCourtroomEvent,
} from './types';
import {
  calculateInteractionProbabilities,
  exploreParallelCourtroomBranches,
} from './quantumInteractionEngine';

const clamp = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

export function createHearingStateSnapshot(input: CourtroomSimulationInput): HearingStateSnapshot {
  const probabilities = calculateInteractionProbabilities(input);
  const branches = exploreParallelCourtroomBranches(probabilities);
  const transcriptDensity = clamp(input.transcript.length / 18);
  const proceduralPressure = probabilities.proceduralPressure;
  const volatility = clamp(
    probabilities.judicialInterruption * 0.28 +
      probabilities.objection * 0.22 +
      probabilities.clarificationNeed * 0.18 +
      proceduralPressure * 0.2
  );
  const activeJudge = input.bench[input.transcript.length % Math.max(1, input.bench.length)]?.name ?? 'Bench';

  return {
    phase: input.transcript.length === 0 ? 'opening' : input.streamingActive ? 'direction' : 'argument',
    proceduralPressure,
    engagement: clamp(probabilities.oralArgumentMomentum + probabilities.benchDirection * 0.35),
    volatility,
    transcriptDensity,
    activeJudge,
    probabilities,
    branches,
  };
}

export function advanceHearingState(
  state: HearingStateSnapshot,
  event: RealtimeCourtroomEvent
): HearingStateSnapshot {
  const nextPhaseByEvent: Record<RealtimeCourtroomEvent['type'], HearingStateSnapshot['phase']> = {
    judicial_interruption: 'interruption',
    objection: 'objection',
    oral_argument: 'argument',
    procedural_pressure: 'direction',
    clarification: 'interruption',
    timeline_shift: 'cooldown',
    bench_direction: 'direction',
  };

  return {
    ...state,
    phase: nextPhaseByEvent[event.type],
    proceduralPressure: clamp(state.proceduralPressure + (event.type === 'procedural_pressure' ? 0.1 : 0.03)),
    engagement: clamp(state.engagement + (event.type === 'oral_argument' ? 0.08 : 0.02)),
    volatility: clamp(state.volatility + event.intensity * 0.08 - (event.type === 'bench_direction' ? 0.06 : 0)),
  };
}
