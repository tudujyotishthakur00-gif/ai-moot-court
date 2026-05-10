/**
 * useStreamingJudge - Frontend streaming state machine hook
 * Manages the complete lifecycle of a judge streaming session
 * Includes abort, retry, and error recovery logic
 */

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  StreamingState,
  StreamingContext,
  StreamStartEvent,
  StreamEvent,
  JudgePersonaId, JudgePersona,
  STREAMING_ERROR_CODES,
} from '@lib/judge/types';

export interface StreamingHookOptions {
  mootTitle: string;
  selectedSide: 'Petitioner' | 'Respondent';
  judgeId: JudgePersonaId;
  judgeName: string; // This should be JudgePersona.name
  transcript: any[];
  rollingSummary?: string;
  concessions?: string[];
  contradictions?: string[];
}

export interface StreamingHookResult {
  // State
  state: StreamingState;
  streamId: string | null;
  contentBuffer: string;
  error: string | null;
  isRetrying: boolean;
  events: StreamEvent[];
  activeJudgeId: JudgePersonaId | null;
  activeJudgeName: string | null;
  litigationStage: string | null;

  // Actions
  startStream: (studentArgument: string, judgeId?: JudgePersonaId, judgeName?: string) => Promise<void>;
  abortStream: () => void;
  retryStream: () => Promise<void>;
  resetStream: () => void;

  // Utilities
  canRetry: boolean;
  isActive: boolean;
  progress: { chunks: number; characters: number };
}

/**
 * Streaming state machine hook
 * Manages state transitions and event handling
 */
export function useStreamingJudge(options: StreamingHookOptions): StreamingHookResult {
  const [state, setState] = useState<StreamingState>('idle');
  const [streamId, setStreamId] = useState<string | null>(null);
  const [contentBuffer, setContentBuffer] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [activeJudgeId, setActiveJudgeId] = useState<JudgePersonaId | null>(null);
  const [activeJudgeName, setActiveJudgeName] = useState<string | null>(null);
  const [litigationStage, setLitigationStage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Refs to avoid closure issues
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastArgumentRef = useRef<string | null>(null);
  const lastJudgeRef = useRef<{ id: JudgePersonaId; name: string } | null>(null);
  const chunkCountRef = useRef(0);

  const MAX_RETRIES = 3;

  /**
   * Transition to new state
   */
  const transitionTo = useCallback((newState: StreamingState) => {
    console.log(`[Streaming] State transition: ${state} → ${newState}`);
    setState(newState);
  }, [state]);

  /**
   * Add event to collection
   */
  const addEvent = useCallback((event: StreamEvent) => {
    setEvents((prev) => [...prev, event]);
  }, []);

  /**
   * Start streaming a new judge response
   */
  const startStream = useCallback(
    async (studentArgument: string, overrideJudgeId?: JudgePersonaId, overrideJudgeName?: string) => {
      try {
        // Validation
        if (!studentArgument.trim()) {
          setError('Argument cannot be empty');
          return;
        }

        // Only allow starting from idle or error state
        if (state !== 'idle' && state !== 'error') {
          setError(`Cannot start stream while in ${state} state`);
          return;
        }

        // Use override judge or default from options
        const activeJudgeId = overrideJudgeId || options.judgeId;
        const activeJudgeName = overrideJudgeName || options.judgeName;

        // Store for retry
        lastJudgeRef.current = { id: activeJudgeId, name: activeJudgeName };

        // Reset state
        setError(null);
        setContentBuffer('');
        setActiveJudgeId(null);
        setActiveJudgeName(null);
        setLitigationStage(null);
        chunkCountRef.current = 0;
        lastArgumentRef.current = studentArgument;

        // Create abort controller
        abortControllerRef.current = new AbortController();

        transitionTo('starting');

        // Call streaming API
        const response = await fetch('/api/judge/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abortControllerRef.current.signal,
          body: JSON.stringify({
            studentArgument,
            judgeId: activeJudgeId,
            judgeName: activeJudgeName,
            judgeSide: activeJudgeId, // Add judgeSide for compatibility
            mootTitle: options.mootTitle,
            selectedSide: options.selectedSide,
            transcript: options.transcript,
            rollingSummary: options.rollingSummary,
            concessions: options.concessions,
            contradictions: options.contradictions,
          }),
        });

        // Extract stream ID from headers
        const newStreamId = response.headers.get('X-Stream-ID') || 'unknown';
        setStreamId(newStreamId);

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || `HTTP ${response.status}`);
        }

        if (!response.body) {
          throw new Error('No response body');
        }

        // Process streaming response
        transitionTo('streaming');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let hasStartEvent = false;
        let hasCompleteEvent = false;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            if (abortControllerRef.current?.signal.aborted) {
              console.log('Stream aborted by user');
              break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (!line.startsWith('data:')) continue;

              const payload = line.slice(5).trim();
              if (!payload) continue;

              try {
                const event = JSON.parse(payload) as StreamEvent; // The parser will add litigationStage
                addEvent(event);

                // Handle events based on type
                switch (event.type) {
                  case 'start':
                    hasStartEvent = true;
                    // This is the key change: update the active speaker and stage
                    setActiveJudgeId(event.judgeId);
                    setActiveJudgeName(event.judgeName);
                    if (event.litigationStage) {
                      setLitigationStage(event.litigationStage);
                    }
                    break;
                  case 'chunk':
                    setContentBuffer((prev) => prev + event.content);
                    chunkCountRef.current++;
                    break;
                  case 'complete':
                    hasCompleteEvent = true;
                    setContentBuffer(event.content);
                    transitionTo('completed');
                    setRetryCount(0);
                    break;
                  case 'error':
                    throw new Error(event.message);
                  case 'abort':
                    transitionTo('aborted');
                    break;
                }
              } catch (parseError) {
                console.warn('Failed to parse event:', parseError);
              }
            }
          }

          // Ensure we got proper lifecycle
          if (!hasCompleteEvent && !abortControllerRef.current?.signal.aborted) {
            throw new Error('Stream ended without completion event');
          }
        } finally {
          reader.releaseLock();
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);

        // Don't treat abort as an error
        if (errorMessage.includes('aborted') || errorMessage.includes('The operation was aborted')) {
          transitionTo('aborted');
          return;
        }

        setError(errorMessage);
        transitionTo('error');
        console.error('Stream error:', errorMessage);
      }
    },
    [state, options, transitionTo, addEvent]
  );

  /**
   * Abort current stream
   */
  const abortStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      transitionTo('aborted');
      console.log('Stream aborted by user');
    }
  }, [transitionTo]);

  /**
   * Retry streaming with same argument
   */
  const retryStream = useCallback(async () => {
    if (retryCount >= MAX_RETRIES) {
      setError('Maximum retries exceeded. Please try again later.');
      return;
    }

    if (!lastArgumentRef.current || !lastJudgeRef.current) {
      setError('No previous argument to retry');
      return;
    }

    setIsRetrying(true);
    setRetryCount((prev) => prev + 1);
    setError(null);

    try {
      // Exponential backoff
      const delay = Math.pow(2, retryCount) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));

      await startStream(lastArgumentRef.current, lastJudgeRef.current.id, lastJudgeRef.current.name);
    } finally {
      setIsRetrying(false);
    }
  }, [retryCount, startStream]);

  /**
   * Reset to idle state
   */
  const resetStream = useCallback(() => {
    // Abort if active
    if (abortControllerRef.current) {
      try {
        abortControllerRef.current.abort();
      } catch {
        // Already aborted
      }
    }

    setState('idle');
    setStreamId(null);
    setContentBuffer('');
    setError(null);
    setIsRetrying(false);
    setActiveJudgeId(null);
    setActiveJudgeName(null);
    setLitigationStage(null);
    setEvents([]);
    setRetryCount(0);
    chunkCountRef.current = 0;
    lastArgumentRef.current = null;
    lastJudgeRef.current = null;
    abortControllerRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        try {
          abortControllerRef.current.abort();
        } catch {
          // Already aborted
        }
      }
    };
  }, []);

  return {
    // State
    state,
    streamId,
    contentBuffer,
    error,
    isRetrying,
    events,
    activeJudgeId,
    activeJudgeName,
    litigationStage,

    // Actions
    startStream,
    abortStream,
    retryStream,
    resetStream,

    // Utilities
    canRetry: retryCount < MAX_RETRIES && (state === 'error' || state === 'aborted'),
    isActive: state === 'starting' || state === 'streaming',
    progress: {
      chunks: chunkCountRef.current,
      characters: contentBuffer.length,
    },
  };
}

/**
 * Hook for managing multiple judge streams with rotation
 */
export function useJudgeStreamingSession() {
  const [currentJudge, setCurrentJudge] = useState<JudgePersonaId | null>(null);
  const [transcriptItems, setTranscriptItems] = useState<any[]>([]);

  const addTranscriptItem = useCallback((item: any) => {
    setTranscriptItems((prev) => [...prev, item]);
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscriptItems([]);
  }, []);

  return {
    currentJudge,
    setCurrentJudge,
    transcriptItems,
    addTranscriptItem,
    clearTranscript,
  };
}
