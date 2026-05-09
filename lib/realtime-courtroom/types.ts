import type { BenchMember, TranscriptEntry } from '@types';

export type CourtroomAgent = 'judge' | 'counsel' | 'opponent' | 'clerk' | 'procedure';

export type CourtroomEventType =
  | 'judicial_interruption'
  | 'objection'
  | 'oral_argument'
  | 'procedural_pressure'
  | 'clarification'
  | 'timeline_shift'
  | 'bench_direction';

export type ConversationalRoute =
  | 'judge_to_counsel'
  | 'opponent_to_bench'
  | 'clerk_to_bench'
  | 'counsel_to_record'
  | 'procedure_to_all';

export interface CourtroomSimulationInput {
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  bench: BenchMember[];
  transcript: TranscriptEntry[];
  latestArgument?: string;
  elapsedSeconds: number;
  streamingActive: boolean;
}

export interface InteractionProbabilityState {
  judicialInterruption: number;
  objection: number;
  oralArgumentMomentum: number;
  proceduralPressure: number;
  clarificationNeed: number;
  benchDirection: number;
}

export interface RealtimeCourtroomEvent {
  id: string;
  timestamp: string;
  type: CourtroomEventType;
  source: CourtroomAgent;
  target: CourtroomAgent;
  route: ConversationalRoute;
  intensity: number;
  probability: number;
  message: string;
}

export interface ParallelCourtroomBranch {
  id: string;
  label: string;
  probability: number;
  nextEventType: CourtroomEventType;
  proceduralEffect: 'accelerates' | 'stabilizes' | 'contests' | 'compresses' | 'deepens';
}

export interface HearingStateSnapshot {
  phase: 'opening' | 'argument' | 'interruption' | 'objection' | 'direction' | 'cooldown';
  proceduralPressure: number;
  engagement: number;
  volatility: number;
  transcriptDensity: number;
  activeJudge: string;
  probabilities: InteractionProbabilityState;
  branches: ParallelCourtroomBranch[];
}

export interface TranscriptFragment {
  speaker: string;
  message: string;
  timestamp: string;
  eventId: string;
}
