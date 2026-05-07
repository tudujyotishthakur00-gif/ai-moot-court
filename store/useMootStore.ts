import { create } from 'zustand';
import { ScoreState, TranscriptEntry, MootSide } from '@types';

interface MootState {
  selectedMootId: string | null;
  selectedSide: MootSide | null;
  transcript: TranscriptEntry[];
  timerSeconds: number;
  score: ScoreState;
  setSelectedMoot: (id: string) => void;
  setSelectedSide: (side: MootSide) => void;
  addTranscriptEntry: (entry: TranscriptEntry) => void;
  setTranscript: (entries: TranscriptEntry[]) => void;
  setTimerSeconds: (seconds: number) => void;
  resetCourtroom: () => void;
  setScore: (score: ScoreState) => void;
}

export const useMootStore = create<MootState>((set) => ({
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
    }),
  setScore: (score) => set({ score }),
}));
