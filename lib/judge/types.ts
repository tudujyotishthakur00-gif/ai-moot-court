/**
 * Judge Streaming Architecture - Type System
 * Comprehensive types for streaming events, sessions, and responses
 */

// Judge personas with distinct characteristics
export type JudgePersonaId = 'CHIEF_JUSTICE' | 'JUSTICE_RAO' | 'JUSTICE_SEN';

export enum JudicialPersonalityType {
  STRICT_PROCEDURAL = 'STRICT_PROCEDURAL',
  CONSTITUTIONAL_LIBERAL = 'CONSTITUTIONAL_LIBERAL',
  TECHNICAL_COMMERCIAL = 'TECHNICAL_COMMERCIAL',
  DELAY_INTOLERANT = 'DELAY_INTOLERANT',
  EVIDENCE_FOCUSED = 'EVIDENCE_FOCUSED'
}

export type JudicialReasoningMode = 
  | 'ProceduralGatekeeping' 
  | 'RightsCalibration' 
  | 'EvidenceTesting' 
  | 'DocketControl' 
  | 'BalancedDeliberation';

export type JudicialObservationType = 
  | 'ProceduralQuestion'
  | 'ConstitutionalProbe'
  | 'FactualClarification'
  | 'CommercialClarification'
  | 'TimelineControl'
  | 'ExpressionOfImpatience'
  | 'Affirmation';

export interface JudicialReasoningState {
  mode: JudicialReasoningMode;
  coherence: number;
  entropy: number;
  dominantSignals: string[];
  stateVector: Record<JudicialObservationType, number>;
}

export interface CourtroomInteractionState {
  litigationStage: string;
  argumentQuality: number;
  timeElapsedSeconds: number;
  proceduralEntropy: number;
  constitutionalSalience?: number;
}

export interface JudgePersona {
  id: JudgePersonaId;
  name: string;
  role: string;
  systemPrompt: string;
  tone: 'formal' | 'aggressive' | 'thoughtful';
  typingSpeed: number; // characters per second
  description: string;
}

// Stream event system with typed events
export type StreamEventType = 'start' | 'chunk' | 'thinking' | 'citation' | 'complete' | 'error' | 'abort';

export interface StreamEventBase {
  type: StreamEventType;
  timestamp: number;
  streamId: string;
}

export interface StreamStartEvent extends StreamEventBase {
  type: 'start';
  judgeId: JudgePersonaId;
  judgeName: string;
  litigationStage?: string;
}

export interface StreamChunkEvent extends StreamEventBase {
  type: 'chunk';
  content: string;
  index: number; // Track chunk order
  totalChunks?: number;
}

export interface StreamThinkingEvent extends StreamEventBase {
  type: 'thinking';
  content: string;
}

export interface StreamCitationEvent extends StreamEventBase {
  type: 'citation';
  source: string;
  context?: string;
}

export interface StreamCompleteEvent extends StreamEventBase {
  type: 'complete';
  content: string;
  totalChunks: number;
  isMock: boolean;
}

export interface StreamErrorEvent extends StreamEventBase {
  type: 'error';
  message: string;
  code?: string;
  recoverable: boolean;
  partialContent?: string; // Content streamed before error
}

export interface StreamAbortEvent extends StreamEventBase {
  type: 'abort';
  reason: string;
  partialContent?: string;
}

export type StreamEvent = 
  | StreamStartEvent 
  | StreamChunkEvent 
  | StreamThinkingEvent 
  | StreamCitationEvent 
  | StreamCompleteEvent 
  | StreamErrorEvent 
  | StreamAbortEvent;

// Stream session tracking
export interface StreamSession {
  id: string;
  judgeId: JudgePersonaId;
  judgeName: string;
  startedAt: number;
  endedAt?: number;
  status: 'active' | 'completed' | 'error' | 'aborted';
  events: StreamEvent[];
  contentBuffer: string;
  chunkCount: number;
  abortController?: AbortController;
}

// Streaming state machine states
export type StreamingState = 'idle' | 'starting' | 'streaming' | 'completed' | 'error' | 'aborted' | 'reconnecting';

// Streaming context for state machine
export interface StreamingContext {
  state: StreamingState;
  streamId: string | null;
  activeJudge: JudgePersonaId | null;
  judgeName: string | null;
  contentBuffer: string;
  chunkIndex: number;
  error: string | null;
  isRetrying: boolean;
  abortedAt: number | null;
  startedAt: number | null;
  completedAt: number | null;
  metadata: {
    mootTitle?: string;
    selectedSide?: 'Petitioner' | 'Respondent';
    studentArgument?: string;
  };
}

// Judge response with metadata
export interface JudgeResponse {
  id: string;
  sessionId: string;
  judgeId: JudgePersonaId;
  judgeName: string;
  content: string;
  timestamp: number;
  isMock: boolean;
  metadata: {
    charCount: number;
    chunkCount: number;
    streamDuration: number;
    success: boolean;
  };
}

// Transcript entry with streaming metadata
export interface TranscriptEntryWithMetadata {
  id: string;
  speaker: 'Student' | 'Judge';
  message: string;
  timestamp: string;
  judgeId?: JudgePersonaId;
  judgeName?: string;
  sessionId?: string;
  metadata?: {
    isMock: boolean;
    charCount: number;
    streamDuration?: number;
  };
}

// Request body for streaming API
export interface StreamRequestBody {
  studentArgument: string;
  judgeName: string;
  judgeId: JudgePersonaId;
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  transcript: TranscriptEntryWithMetadata[];
}

// Error with recovery options
export interface StreamingError extends Error {
  code: string;
  recoverable: boolean;
  partialContent?: string;
  timestamp: number;
}

// Judge availability check
export interface JudgeAvailability {
  judgeId: JudgePersonaId;
  isAvailable: boolean;
  lastUsed?: number;
  activeSessionCount: number;
}

// Constants for streaming configuration
export const STREAMING_CONFIG = {
  MAX_CONCURRENT_STREAMS: 1, // Only one active stream per session
  STREAM_TIMEOUT: 60000, // 60 seconds
  CHUNK_TIMEOUT: 5000, // 5 seconds per chunk
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // milliseconds
  BUFFER_FLUSH_INTERVAL: 100, // milliseconds
  MAX_RESPONSE_TOKENS: 400,
};

// Error codes
export const STREAMING_ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  PARSE_ERROR: 'PARSE_ERROR',
  GEMINI_ERROR: 'GEMINI_ERROR',
  ABORTED: 'ABORTED',
  DUPLICATE_START: 'DUPLICATE_START',
  DUPLICATE_COMPLETE: 'DUPLICATE_COMPLETE',
  INVALID_JUDGE: 'INVALID_JUDGE',
  STREAM_CORRUPTION: 'STREAM_CORRUPTION',
} as const;
