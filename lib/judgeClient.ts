import { TranscriptEntry, MootArticle } from '@types';
import { JudgePersonaId, StreamEvent } from '@lib/judge/types';
import { rotateToNextJudge, getJudgeNameFromId as getNameFromId } from '@lib/judge/promptBuilder';

export type JudgeSideType = JudgePersonaId;

/**
 * Extended streaming response with additional metadata
 */
export interface StreamingJudgeResponse {
  type:
    | 'start'
    | 'chunk'
    | 'complete'
    | 'error'
    | 'abort'
    | 'thinking'
    | 'citation';

  judge?: string;
  judgeName?: string;
  judgeId?: string;

  content?: string;
  fullContent?: string;

  isMock?: boolean;

  error?: string;
  message?: string;

  partialContent?: string;

  reason?: string;

  source?: string;

  streamId?: string;
  sessionId?: string;

  timestamp?: number;

  index?: number;
  totalChunks?: number;

  recoverable?: boolean;
}
/**
 * Rotate to next judge in sequence
 */
export function rotateJudge(currentJudgeId: JudgeSideType | null): JudgeSideType {
  return rotateToNextJudge(currentJudgeId);
}

/**
 * Get formatted judge name from ID
 */
export function getJudgeNameFromId(judgeId: JudgeSideType): string {
  return getNameFromId(judgeId);
}

/**
 * Non-streaming API call to judge
 * Use for simple responses that don't require streaming
 */
export async function callJudgeAPI(
  studentArgument: string,
  judgeId: JudgeSideType,
  mootTitle: string,
  mootArticles: MootArticle[],
  selectedSide: 'Petitioner' | 'Respondent',
  transcript: TranscriptEntry[]
): Promise<{ message: string; judge: string; judgeId: JudgeSideType }> {
  const judgeName = getJudgeNameFromId(judgeId);

  const response = await fetch('/api/judge', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      studentArgument,
      judgeName,
      judgeId,
      mootTitle,
      mootArticles,
      selectedSide,
      transcript,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details || error.error || 'Failed to get judge response');
  }

  return response.json();
}

/**
 * Streaming API call with AbortController support
 * Properly handles lifecycle events and error recovery
 */
export async function callStreamingJudgeAPI(
  studentArgument: string,
  judgeId: JudgeSideType,
  mootTitle: string,
  mootArticles: MootArticle[],
  selectedSide: 'Petitioner' | 'Respondent',
  transcript: TranscriptEntry[],
  onChunk: (response: StreamingJudgeResponse) => void,
  signal?: AbortSignal
): Promise<void> {
  const judgeName = getJudgeNameFromId(judgeId);

  try {
    const response = await fetch('/api/judge/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
      body: JSON.stringify({
        studentArgument,
        judgeName,
        judgeId,
        mootTitle,
        selectedSide,
        transcript,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `HTTP ${response.status}: Failed to start streaming`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Failed to get response reader');
    }

    const decoder = new TextDecoder();
    let receivedComplete = false;
    let receivedError = false;
    let buffer = '';

    try {
      while (true) {
        // Check if aborted
        if (signal?.aborted) {
          console.log('Stream aborted by client');
          reader.releaseLock();
          return;
        }

        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          if (!line.startsWith('data:')) continue;

          const payload = line.slice(5).trim();
          if (!payload) continue;
          if (payload === '[DONE]') continue;

          try {
            const data = JSON.parse(payload) as StreamEvent;

            // Normalize field names for backward compatibility
            const normalized: StreamingJudgeResponse = {
              ...data,
              judge: (data as any).judge || (data as any).judgeName || judgeName,
              judgeName,
            };

            onChunk(normalized);

            if (data.type === 'complete') {
              receivedComplete = true;
            }
            if (data.type === 'error') {
              receivedError = true;
            }
            if (data.type === 'abort') {
              return;
            }
          } catch (parseError) {
            console.warn('Skipping malformed streaming data:', line, parseError);
          }
        }
      }

      // Ensure we got a completion event
      if (!receivedComplete && !receivedError) {
        onChunk({
          type: 'complete',
          judge: judgeName,
          judgeName,
          content: '',
          fullContent: '',
        });
      }
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Stream aborted');
      onChunk({
        type: 'abort',
        judge: judgeName,
        judgeName,
        reason: 'Stream aborted by user',
      });
      return;
    }

    const message = error instanceof Error ? error.message : String(error);
    console.error('Streaming error:', message);

    onChunk({
      type: 'error',
      judge: judgeName,
      judgeName,
      error: message,
      message,
      recoverable: true,
    });
  }
}
