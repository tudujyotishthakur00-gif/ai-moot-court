import { CourtroomIssue, TranscriptEntry } from '@lib/ai/types';

export interface HearingMemory {
  hearingId: string;
  summary: string;
  participants: string[];
  issues: CourtroomIssue[];
  createdAt: number;
  updatedAt: number;
}

export interface TranscriptMemory {
  sessionId: string;
  entries: TranscriptEntry[];
  createdAt: number;
  updatedAt: number;
}

export interface IssueTracking {
  issueId: string;
  description: string;
  status: 'open' | 'pending' | 'resolved';
  relatedArticles: string[];
}

export class ContextManager {
  private hearingMemory: HearingMemory[] = [];
  private transcriptMemory: TranscriptMemory[] = [];
  private issueTracking: IssueTracking[] = [];

  public createHearingMemory(memory: HearingMemory): void {
    this.hearingMemory.push(memory);
  }

  public createTranscriptMemory(memory: TranscriptMemory): void {
    this.transcriptMemory.push(memory);
  }

  public trackIssue(issue: IssueTracking): void {
    this.issueTracking.push(issue);
  }

  public getHearingMemory(): HearingMemory[] {
    return [...this.hearingMemory];
  }

  public getTranscriptMemory(): TranscriptMemory[] {
    return [...this.transcriptMemory];
  }

  public getIssueTracking(): IssueTracking[] {
    return [...this.issueTracking];
  }
}
