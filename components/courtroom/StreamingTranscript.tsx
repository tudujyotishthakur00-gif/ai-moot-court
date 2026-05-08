'use client';

import { useState, useEffect, useRef } from 'react';
import { StreamingJudgeResponse } from '@lib/judgeClient';

interface StreamingTranscriptProps {
  isStreaming: boolean;
  streamingResponse: StreamingJudgeResponse | null;
  onComplete: (fullResponse: string, judge: string) => void;
}

export function StreamingTranscript({
  isStreaming,
  streamingResponse,
  onComplete
}: StreamingTranscriptProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [currentJudge, setCurrentJudge] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);
  const lastProcessedResponseRef = useRef<StreamingJudgeResponse | null>(null);

  useEffect(() => {
    if (!streamingResponse) return;

    // Deduplication check: Do not process the exact same response object twice
    if (lastProcessedResponseRef.current === streamingResponse) return;
    lastProcessedResponseRef.current = streamingResponse;

    switch (streamingResponse.type) {
      case 'start':
        setCurrentJudge(streamingResponse.judge || '');
        setDisplayedText('');
        setIsTyping(true);
        break;

      case 'chunk':
        if (streamingResponse.content) {
          setDisplayedText(prev => prev + streamingResponse.content);
        }
        break;

      case 'complete': {
        setIsTyping(false);
        const finalText = streamingResponse.fullContent ?? streamingResponse.content ?? displayedText;
        setDisplayedText(finalText);

        const judgeName = streamingResponse.judge || currentJudge;
        if (finalText && judgeName) {
          onComplete(finalText, judgeName);
        }
        break;
      }

      case 'error':
        setIsTyping(false);
        console.error('Streaming error:', streamingResponse.error);
        break;
    }
  }, [streamingResponse, onComplete, currentJudge, displayedText]);

  // Auto-scroll to bottom when new text is added
  useEffect(() => {
    if (textRef.current) {
      textRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [displayedText]);

  if (!isStreaming) return null;

  return (
    <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-court-gold/80">Live Response</p>
          <h2 className="text-lg font-semibold text-white">Judge Speaking</h2>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-court-gold rounded-full animate-pulse"></div>
          <span className="text-xs text-court-gold uppercase tracking-[0.24em]">
            {isTyping ? 'Typing' : 'Complete'}
          </span>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3 text-sm text-white/70 mb-3">
          <span className="font-semibold text-white">
            {currentJudge || 'Judge'}
          </span>
          <span className="text-xs">Live</span>
        </div>
        <div className="text-sm leading-6 text-white/80">
          <span ref={textRef}>
            {displayedText}
            {isTyping && (
              <span className="inline-block w-1 h-4 bg-court-gold animate-pulse ml-1"></span>
            )}
          </span>
        </div>
      </div>

      {streamingResponse?.isMock && (
        <div className="mt-3 text-xs text-amber-400">
          ⚠️ Using mock response (set OPENAI_API_KEY for real responses)
        </div>
      )}
    </div>
  );
}