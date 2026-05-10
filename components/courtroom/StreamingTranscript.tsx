'use client';

import { useState, useEffect, useRef } from 'react';
import { AlertCircle, RotateCcw, X } from 'lucide-react';
import { StreamingJudgeResponse } from '@lib/judgeClient';

interface StreamingTranscriptProps {
  isStreaming: boolean;
  streamingResponse: StreamingJudgeResponse | null;
  onComplete: (fullResponse: string, judge: string) => void;
  onAbort?: () => void;
  onRetry?: () => void;
  error?: string | null;
  canRetry?: boolean;
}

export function StreamingTranscript({
  isStreaming,
  streamingResponse,
  onComplete,
  onAbort,
  onRetry,
  error,
  canRetry,
}: StreamingTranscriptProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [currentJudge, setCurrentJudge] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [partialContent, setPartialContent] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const lastProcessedRef = useRef<{ eventId: string } | null>(null);

  // Deduplicate events using unique event ID
  const getEventId = (response: StreamingJudgeResponse): string => {
    return `${response.type}-${response.timestamp || Date.now()}-${(response.streamId || '')}`;
  };

  useEffect(() => {
    if (!streamingResponse) return;

    const eventId = getEventId(streamingResponse);

    // Deduplication: skip if we've already processed this event
    if (lastProcessedRef.current?.eventId === eventId) {
      return;
    }
    lastProcessedRef.current = { eventId };

    try {
      switch (streamingResponse.type) {
        case 'start':
          setCurrentJudge(streamingResponse.judge || streamingResponse.judgeName || '');
          setDisplayedText('');
          setPartialContent('');
          setIsTyping(true);
          setHasError(false);
          break;

        case 'chunk':
          if (streamingResponse.content) {
            setDisplayedText((prev) => prev + streamingResponse.content);
            setPartialContent((prev) => prev + streamingResponse.content);
          }
          break;

        case 'thinking':
          if (streamingResponse.content) {
            console.log('[Judge thinking]', streamingResponse.content);
          }
          break;

        case 'citation':
          console.log('[Citation]', streamingResponse.source);
          break;

        case 'complete': {
          setIsTyping(false);
          const finalText = streamingResponse.content || displayedText;
          setDisplayedText(finalText);
          setPartialContent(finalText);

          const judgeName = streamingResponse.judge || streamingResponse.judgeName || currentJudge;
          if (finalText && judgeName) {
            onComplete(finalText, judgeName);
          }
          break;
        }

        case 'error': {
          setIsTyping(false);
          setHasError(true);
          console.error('Streaming error:', streamingResponse.message || streamingResponse.error);

          // Preserve partial content
          if (streamingResponse.partialContent) {
            setPartialContent(streamingResponse.partialContent);
            setDisplayedText(streamingResponse.partialContent);
          }
          break;
        }

        case 'abort': {
          setIsTyping(false);
          setHasError(true);
          console.log('Stream aborted:', streamingResponse.reason);
          break;
        }
      }
    } catch (err) {
      console.error('Error processing streaming response:', err);
      setHasError(true);
      setIsTyping(false);
    }
  }, [streamingResponse]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const nearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 80;

    if (!nearBottom && !isTyping) return;
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, [displayedText, isTyping]);

  // Show combined error from props or streaming response
  const errorMessage = error || (streamingResponse?.type === 'error' ? streamingResponse.message || streamingResponse.error : null);
  const showError = hasError || !!errorMessage;

  if (!isStreaming && !displayedText && !showError) return null;

  
  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#d8b96d]/80">
            {showError ? 'Stream Status' : 'Live Response'}
          </p>
          <h2 className="text-lg font-semibold text-white">Judicial Observation</h2>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {showError ? (
            <div className="flex items-center gap-2 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <span className="text-xs text-red-400 uppercase tracking-[0.24em]">Error</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-full border border-[#d8b96d]/30 bg-[#d8b96d]/10 px-3 py-1">
              <div className="w-2 h-2 bg-[#d8b96d] rounded-full animate-pulse"></div>
              <span className="text-xs text-[#d8b96d] uppercase tracking-[0.24em]">
                {isTyping ? 'Typing' : 'Complete'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className={`rounded-3xl border p-4 backdrop-blur-xl ${
        showError
          ? 'border-red-400/30 bg-red-950/20'
          : 'border-white/10 bg-black/30'
      }`}>
        <div className="flex items-center justify-between gap-3 text-sm text-white/70 mb-3">
          <span className="font-semibold text-white">{currentJudge || 'Judge'}</span>
          <span className="text-xs">{showError ? 'Interrupted' : 'Live'}</span>
        </div>

        <div ref={containerRef} className="text-sm leading-6 text-white/80 max-h-48 overflow-y-auto">
          <span>
            {displayedText}
            {isTyping && (
              <span className="inline-block w-1 h-4 bg-[#d8b96d] animate-pulse ml-1"></span>
            )}
          </span>

          {/* Interruption Notice */}
          {showError && displayedText && (
            <div className="mt-3 p-3 rounded-lg bg-red-950/40 border border-red-400/30">
              <p className="text-xs text-red-200">
                ⚠️ Stream was interrupted. Partial response has been preserved.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-3 p-3 rounded-lg bg-red-950/40 border border-red-400/30">
          <p className="text-xs text-red-200">
            <strong>Error:</strong> {errorMessage}
          </p>
        </div>
      )}

      {/* Mock Response Notice */}
      {streamingResponse?.isMock && (
        <div className="mt-3 p-3 rounded-lg bg-amber-950/40 border border-amber-400/30">
          <p className="text-xs text-amber-200 flex items-center gap-2">
            ℹ️ Using mock response (set GEMINI_API_KEY for real responses)
          </p>
        </div>
      )}

      {/* Action Buttons */}
      {(isStreaming || showError) && (
        <div className="mt-4 flex gap-2">
          {isStreaming && onAbort && (
            <button
              onClick={onAbort}
              className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <X className="h-3 w-3" />
              Stop
            </button>
          )}

          {showError && canRetry && onRetry && (
            <button
              onClick={onRetry}
              className="flex items-center gap-2 rounded-full bg-[#d8b96d] px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-[#e6c86a]"
            >
              <RotateCcw className="h-3 w-3" />
              Retry
            </button>
          )}
        </div>
      )}

      {/* Progress Info */}
      {isStreaming && (
        <div className="mt-3 text-xs text-white/60">
          {displayedText.length} characters streamed
        </div>
      )}
    </div>
  );
}