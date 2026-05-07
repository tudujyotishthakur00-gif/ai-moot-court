import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ScoreState, TranscriptEntry, MootSide } from '@types';

interface MootState {
  selectedMootId: string | null;
  selectedSide: MootSide | null;
  transcript: TranscriptEntry[];
  timerSeconds: number;
  score: ScoreState;
  currentJudgeId: string | null;
  _hydrated: boolean;
  setSelectedMoot: (id: string) => void;
  setSelectedSide: (side: MootSide) => void;
  addTranscriptEntry: (entry: TranscriptEntry) => void;
  setTranscript: (entries: TranscriptEntry[]) => void;
  setTimerSeconds: (seconds: number) => void;
  resetCourtroom: () => void;
  setScore: (score: ScoreState) => void;
  setCurrentJudgeId: (id: string) => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useMootStore = create<MootState>()(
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
      _hydrated: false,
      setSelectedMoot: (id) => set({ selectedMootId: id }),
      setSelectedSide: (side) => set({ selectedSide: side }),
      addTranscriptEntry: (entry) => set((state) => ({ transcript: [...state.transcript, entry] })),
      setTranscript: (entries) => set({ transcript: entries }),
      setTimerSeconds: (seconds) => set({ timerSeconds: seconds }),
      resetCourtroom: () =>
        set({
          selectedSide: null,
          transcript: [],
          timerSeconds: 0,
          score: { total: 0, clarity: 0, structure: 0, precedent: 0, presence: 0 },
          currentJudgeId: null,
        }),
      setScore: (score) => set({ score }),
      setCurrentJudgeId: (id) => set({ currentJudgeId: id }),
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
