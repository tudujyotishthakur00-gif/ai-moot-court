import { AIStreamEvent, AIStreamChunkEvent, AIStreamCompleteEvent, AIStreamErrorEvent, AIStreamStartEvent, AIStreamAbortEvent, CreateStreamResponseArgs } from '@lib/ai/stream/types';
import { streamJudgeResponse } from '@lib/ai/stream/streamJudgeResponse';
import { STREAMING_CONFIG, STREAMING_ERROR_CODES, JudgePersonaId } from '@lib/judge/types';

const encoder = new TextEncoder();

function buildSsePayload(event: AIStreamEvent): Uint8Array {
  const encoded = encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
  return encoded;
}

function sendEvent(controller: ReadableStreamDefaultController<Uint8Array>, event: AIStreamEvent): void {
  try {
    controller.enqueue(buildSsePayload(event));
  } catch (error) {
    console.error('Failed to enqueue SSE event:', error);
  }
}

export function createStreamResponse({
  prompt,
  judgeId,
  judgeName,
  streamId,
  signal,
  onComplete,
  onError,
  onAbort,
}: CreateStreamResponseArgs): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let hasSentStart = false;
      let fullContent = '';
      let bufferedContent = '';
      let chunkCount = 0;
      let lastFlushTime = Date.now();

      const startEvent: AIStreamStartEvent = {
        type: 'start',
        judgeId,
        judgeName,
        timestamp: Date.now(),
        streamId,
      };

      sendEvent(controller, startEvent);
      hasSentStart = true;

      try {
        const responseStream = await streamJudgeResponse(prompt, judgeId as JudgePersonaId, signal);

        for await (const char of responseStream) {
          if (signal?.aborted) {
            const abortEvent: AIStreamAbortEvent = {
              type: 'abort',
              reason: 'Client aborted',
              partialContent: fullContent,
              timestamp: Date.now(),
              streamId,
            };
            sendEvent(controller, abortEvent);
            onAbort?.('Client aborted', fullContent);
            controller.close();
            return;
          }

          fullContent += char;
          bufferedContent += char;

          const now = Date.now();
          const shouldFlush =
            bufferedContent.length > 0 &&
            ((now - lastFlushTime) > STREAMING_CONFIG.BUFFER_FLUSH_INTERVAL || ['.', '!', '?'].includes(char));

          if (shouldFlush) {
            const chunkEvent: AIStreamChunkEvent = {
              type: 'chunk',
              content: bufferedContent,
              index: chunkCount,
              timestamp: Date.now(),
              streamId,
            };
            sendEvent(controller, chunkEvent);
            chunkCount += 1;
            bufferedContent = '';
            lastFlushTime = now;
            await new Promise((resolve) => setTimeout(resolve, 10));
          }
        }

        if (bufferedContent.length > 0) {
          const chunkEvent: AIStreamChunkEvent = {
            type: 'chunk',
            content: bufferedContent,
            index: chunkCount,
            timestamp: Date.now(),
            streamId,
          };
          sendEvent(controller, chunkEvent);
          chunkCount += 1;
        }

        const completeEvent: AIStreamCompleteEvent = {
          type: 'complete',
          content: fullContent,
          totalChunks: chunkCount,
          isMock: !process.env.GEMINI_API_KEY,
          timestamp: Date.now(),
          streamId,
        };
        sendEvent(controller, completeEvent);
        onComplete?.(fullContent, chunkCount);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorEvent: AIStreamErrorEvent = {
          type: 'error',
          message: 'Failed to generate response. Preserving partial content.',
          code: STREAMING_ERROR_CODES.GEMINI_ERROR,
          recoverable: true,
          partialContent: fullContent,
          timestamp: Date.now(),
          streamId,
        };
        sendEvent(controller, errorEvent);
        onError?.(errorMessage, fullContent);
      } finally {
        controller.close();
      }
    },
  });
}
