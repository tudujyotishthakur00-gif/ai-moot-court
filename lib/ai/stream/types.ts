export type AIStreamEventType = 'start' | 'chunk' | 'complete' | 'error' | 'abort';

export interface AIStreamEventBase {
  type: AIStreamEventType;
  timestamp: number;
  streamId: string;
}

export interface AIStreamStartEvent extends AIStreamEventBase {
  type: 'start';
  judgeId: string;
  judgeName: string;
}

export interface AIStreamChunkEvent extends AIStreamEventBase {
  type: 'chunk';
  content: string;
  index: number;
  totalChunks?: number;
}

export interface AIStreamCompleteEvent extends AIStreamEventBase {
  type: 'complete';
  content: string;
  totalChunks: number;
  isMock: boolean;
}

export interface AIStreamErrorEvent extends AIStreamEventBase {
  type: 'error';
  message: string;
  code?: string;
  recoverable: boolean;
  partialContent?: string;
}

export interface AIStreamAbortEvent extends AIStreamEventBase {
  type: 'abort';
  reason: string;
  partialContent?: string;
}

export type AIStreamEvent =
  | AIStreamStartEvent
  | AIStreamChunkEvent
  | AIStreamCompleteEvent
  | AIStreamErrorEvent
  | AIStreamAbortEvent;

export interface CreateStreamResponseArgs {
  prompt: string;
  judgeId: string;
  judgeName: string;
  streamId: string;
  signal?: AbortSignal;
  onComplete?: (content: string, totalChunks: number) => void;
  onError?: (message: string, partialContent: string) => void;
  onAbort?: (reason: string, partialContent: string) => void;
}
