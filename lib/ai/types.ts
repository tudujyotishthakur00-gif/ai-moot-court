export type JudgeSideType = 'Petitioner' | 'Respondent';

export interface TranscriptEntry {
  speaker: 'Student' | 'Judge';
  message: string;
  timestamp: string;
  judgeId?: string;
  judgeName?: string;
  sessionId?: string;
  metadata?: Record<string, unknown>;
}

export interface CourtroomIssue {
  facts: string;
  constitutionalIssue: string;
  petitionerPosition: string;
  statePosition: string;
}

export interface BenchState {
  judgePrompt: string;
  issuePrompt: string;
  benchPrompt: string;
  proceduralInstructions: string;
}

export interface StreamingJudgeResponse {
  judgeId: string;
  judgeName: string;
  content: string;
  isMock: boolean;
  streamId?: string;
  timestamp?: number;
}
