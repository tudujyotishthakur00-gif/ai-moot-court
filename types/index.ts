export type MootArticle = 'Article 14' | 'Article 19' | 'Article 21' | 'Article 25' | 'Article 32' | 'Article 226';

export type MootDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type MootSide = 'Petitioner' | 'Respondent';

export interface BenchMember {
  name: string;
  role: string;
  experience: string;
}

export interface Precedent {
  caseName: string;
  year: string;
  summary: string;
}

export interface SideArgument {
  title: string;
  summary: string;
  keyPoints: string[];
}

export interface MootProblem {
  id: string;
  title: string;
  articles: MootArticle[];
  difficulty: MootDifficulty;
  description: string;
  facts: string[];
  issues: string[];
  provisions: string[];
  bench: BenchMember[];
  petitionerArgument: SideArgument;
  respondentArgument: SideArgument;
  precedents: Precedent[];
}

export interface TranscriptEntry {
  speaker: 'Student' | 'Judge' | 'Petitioner Counsel' | 'Respondent Counsel';
  message: string;
  timestamp: string;
  judgeName?: string;
  judgeId?: string;
}

// Extended transcript entry with streaming metadata
export interface TranscriptEntryWithMetadata extends TranscriptEntry {
  id?: string;
  sessionId?: string;
  metadata?: {
    isMock: boolean;
    charCount: number;
    streamDuration?: number;
  };
}

export interface ScoreState {
  total: number;
  clarity: number;
  structure: number;
  precedent: number;
  presence: number;
}

export interface EvaluationSummary {
  strengths: string[];
  weaknesses: string[];
  categoryBreakdown: Record<string, number>;
}
