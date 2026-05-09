import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ScoreState, TranscriptEntry, MootSide } from '@types';
import type { JudicialBehavior } from '@lib/judicial-personality/types';
import type { ArgumentEvaluationMetrics } from '../lib/argument-evaluation/types';

export interface PastSessionData {
  id: string;
  caseTitle: string;
  date: string; // ISO string
  behavior: JudicialBehavior;
  metrics: ArgumentEvaluationMetrics;
}

interface MootState {
  selectedMootId: string | null;
  selectedSide: MootSide | null;
  transcript: TranscriptEntry[];
  timerSeconds: number;
  score: ScoreState;
  currentJudgeId: string | null;
  
  // Phase 2B: Memory System
  rollingSummary: string;
  concessions: string[];
  contradictions: string[];
  
  // Analytics & Realtime Feedback
  pastSessions: PastSessionData[];
  currentJudicialBehavior: JudicialBehavior | null;
  currentArgumentEvaluation: ArgumentEvaluationMetrics | null;

  _hydrated: boolean;
  setSelectedMoot: (id: string) => void;
  setSelectedSide: (side: MootSide) => void;
  addTranscriptEntry: (entry: TranscriptEntry) => void;
  setTranscript: (entries: TranscriptEntry[]) => void;
  setTimerSeconds: (seconds: number) => void;
  resetCurrentSession: () => void;
  setScore: (score: ScoreState) => void;
  setCurrentJudgeId: (id: string) => void;
  
  // Phase 2B actions
  setRollingSummary: (summary: string) => void;
  addConcessions: (concessions: string[]) => void;
  addContradictions: (contradictions: string[]) => void;

  // Analytics & Feedback actions
  addPastSession: (session: PastSessionData) => void;
  clearPastSessions: () => void;
  setJudicialBehavior: (behavior: JudicialBehavior | null) => void;
  setArgumentEvaluation: (metrics: ArgumentEvaluationMetrics | null) => void;
  
  // Phase 2E: Voice Playback
  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
  
  setHydrated: (hydrated: boolean) => void;
}

export const useMootStore = create<MootState & { setJudicialBehavior: (b: JudicialBehavior | null) => void; setArgumentEvaluation: (m: ArgumentEvaluationMetrics | null) => void; }>()(
  persist(
    (set) => ({
      selectedMootId: null,
      selectedSide: null,
      transcript: [],
      timerSeconds: 0,
      score: {
        total: 0,
        clarity: 0,
        structure: 0,
        precedent: 0,
        presence: 0,
      },
      currentJudgeId: null,
      
      rollingSummary: '',
      concessions: [],
      contradictions: [],
      
      pastSessions: [],
      currentJudicialBehavior: null,
      currentArgumentEvaluation: null,

      voiceEnabled: true,
      
      _hydrated: false,
      setSelectedMoot: (id) => set({ selectedMootId: id }),
      setSelectedSide: (side) => set({ selectedSide: side }),
      addTranscriptEntry: (entry) => set((state) => ({ transcript: [...state.transcript, entry] })),
      setTranscript: (entries) => set({ transcript: entries }),
      setTimerSeconds: (seconds) => set({ timerSeconds: seconds }),
      resetCurrentSession: () =>
        set({
          transcript: [],
          timerSeconds: 0,
          score: { total: 0, clarity: 0, structure: 0, precedent: 0, presence: 0 },
          currentJudicialBehavior: null,
          currentArgumentEvaluation: null,
        }),
      setScore: (score) => set({ score }),
      setCurrentJudgeId: (id) => set({ currentJudgeId: id }),
      
      setRollingSummary: (summary) => set({ rollingSummary: summary }),
      addConcessions: (newConcessions) => set((state) => ({ concessions: Array.from(new Set([...state.concessions, ...newConcessions])) })),
      addContradictions: (newContradictions) => set((state) => ({ contradictions: Array.from(new Set([...state.contradictions, ...newContradictions])) })),
      
      addPastSession: (session) => set((state) => ({ pastSessions: [...state.pastSessions, session] })),
      clearPastSessions: () => set({ pastSessions: [] }),
      setJudicialBehavior: (behavior) => set({ currentJudicialBehavior: behavior }),
      setArgumentEvaluation: (metrics) => set({ currentArgumentEvaluation: metrics }),

      setVoiceEnabled: (enabled) => set({ voiceEnabled: enabled }),
      
      setHydrated: (hydrated) => set({ _hydrated: hydrated }),
    }),
    {
      name: 'moot-store-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHydrated(true);
        }
      },
    }
  )
);
