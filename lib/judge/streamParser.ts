/**
 * Stream Parser - Safe SSE/Event parsing for real-time judge responses
 * Handles malformed chunks, partial data, and incremental streaming
 */

import { StreamEvent, StreamEventType, STREAMING_ERROR_CODES } from './types';
import { isValidJudgeId } from './promptBuilder';

export class StreamParseError extends Error {
  constructor(
    public code: string,
    message: string,
    public recoverable: boolean = true,
    public rawData?: string
  ) {
    super(message);
    this.name = 'StreamParseError';
  }
}

export interface ParseResult {
  events: StreamEvent[];
  errors: StreamParseError[];
  unparsedBuffer: string;
}

export class StreamParser {
  private decoder: TextDecoder;
  private buffer: string = '';
  private chunkIndex: number = 0;
  private hasStartEvent: boolean = false;
  private hasCompleteEvent: boolean = false;
  private streamId: string;

  constructor(streamId: string) {
    this.decoder = new TextDecoder();
    this.streamId = streamId;
  }

  /**
   * Parse incoming stream data safely
   * Handles malformed JSON, incomplete lines, and recovers from errors
   */
  public parse(data: Uint8Array): ParseResult {
    const events: StreamEvent[] = [];
    const errors: StreamParseError[] = [];

    // Safely decode data
    try {
      this.buffer += this.decoder.decode(data, { stream: true });
    } catch (error) {
      errors.push(
        new StreamParseError(
          STREAMING_ERROR_CODES.PARSE_ERROR,
          'Failed to decode stream data',
          true,
          data.toString()
        )
      );
      return { events, errors, unparsedBuffer: this.buffer };
    }

    // Split by lines and process each
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() || ''; // Keep incomplete line in buffer

    for (const line of lines) {
      if (!line.trim()) continue;

      // Skip non-data lines
      if (!line.startsWith('data:')) {
        if (line === '[DONE]' || line === ':') continue;
        errors.push(
          new StreamParseError(
            STREAMING_ERROR_CODES.PARSE_ERROR,
            `Invalid SSE line format: ${line}`,
            true,
            line
          )
        );
        continue;
      }

      // Extract JSON payload
      const payload = line.slice(5).trim();
      if (!payload) continue;

      const result = this.parseEventPayload(payload);
      if (result.event) {
        events.push(result.event);
      }
      if (result.error) {
        errors.push(result.error);
      }
    }

    return { events, errors, unparsedBuffer: this.buffer };
  }

  /**
   * Parse individual event payload with validation
   */
  private parseEventPayload(payload: string): {
    event: StreamEvent | null;
    error: StreamParseError | null;
  } {
    try {
      // Safe JSON parse
      let data: unknown;
      try {
        data = JSON.parse(payload);
      } catch {
        return {
          event: null,
          error: new StreamParseError(
            STREAMING_ERROR_CODES.PARSE_ERROR,
            `Invalid JSON in stream: ${payload.slice(0, 50)}...`,
            true,
            payload
          ),
        };
      }

      // Validate data is object
      if (!data || typeof data !== 'object') {
        return {
          event: null,
          error: new StreamParseError(
            STREAMING_ERROR_CODES.PARSE_ERROR,
            'Payload is not a valid object',
            true,
            payload
          ),
        };
      }

      const obj = data as Record<string, unknown>;
      const type = obj.type as string | undefined;

      // Validate event type
      if (!type || typeof type !== 'string') {
        return {
          event: null,
          error: new StreamParseError(
            STREAMING_ERROR_CODES.PARSE_ERROR,
            'Missing or invalid event type',
            true,
            payload
          ),
        };
      }

      // Detect duplicate events
      if (type === 'start' && this.hasStartEvent) {
        return {
          event: null,
          error: new StreamParseError(
            STREAMING_ERROR_CODES.DUPLICATE_START,
            'Received duplicate start event',
            true,
            payload
          ),
        };
      }

      if (type === 'complete' && this.hasCompleteEvent) {
        return {
          event: null,
          error: new StreamParseError(
            STREAMING_ERROR_CODES.DUPLICATE_COMPLETE,
            'Received duplicate complete event',
            false, // This is not recoverable - stream is corrupted
            payload
          ),
        };
      }

      // Build event based on type
      const baseEvent = {
        timestamp: Date.now(),
        streamId: this.streamId,
      };

      const event = this.buildEvent(type, obj, baseEvent);

      // Track lifecycle events
      if (type === 'start') {
        this.hasStartEvent = true;
      }
      if (type === 'complete') {
        this.hasCompleteEvent = true;
      }

      return { event, error: null };
    } catch (error) {
      return {
        event: null,
        error: new StreamParseError(
          STREAMING_ERROR_CODES.PARSE_ERROR,
          `Unexpected error parsing event: ${error instanceof Error ? error.message : String(error)}`,
          true,
          payload
        ),
      };
    }
  }

  /**
   * Build typed event from parsed data
   */
  private buildEvent(
    type: string,
    data: Record<string, unknown>,
    baseEvent: { timestamp: number; streamId: string }
  ): StreamEvent | null {
    try {
      switch (type) {
        case 'start': {
          const rawJudgeId = (data.judgeId as string) || (data.judge_id as string);
          const judgeId = isValidJudgeId(rawJudgeId) ? rawJudgeId : 'CHIEF_JUSTICE';
          return {
            ...baseEvent,
            type: 'start',
            judgeId,
            judgeName: (data.judgeName as string) || (data.judge as string) || 'Judge',
            litigationStage: data.litigationStage as string | undefined,
          };
        }

        case 'chunk': {
          const content = (data.content as string) || '';
          if (!content) {
            // Empty chunk is acceptable - just skip it
            return null;
          }
          return {
            ...baseEvent,
            type: 'chunk',
            content,
            index: this.chunkIndex++,
            totalChunks: data.totalChunks as number | undefined,
          };
        }

        case 'thinking':
          return {
            ...baseEvent,
            type: 'thinking',
            content: (data.content as string) || '',
          };

        case 'citation':
          return {
            ...baseEvent,
            type: 'citation',
            source: (data.source as string) || '',
            context: data.context as string | undefined,
          };

        case 'complete': {
          const content = (data.content as string) || '';
          return {
            ...baseEvent,
            type: 'complete',
            content,
            totalChunks: this.chunkIndex,
            isMock: (data.isMock as boolean) ?? false,
          };
        }

        case 'error':
          return {
            ...baseEvent,
            type: 'error',
            message: (data.message as string) || (data.error as string) || 'Unknown error',
            code: data.code as string | undefined,
            recoverable: (data.recoverable as boolean) ?? true,
            partialContent: data.partialContent as string | undefined,
          };

        case 'abort':
          return {
            ...baseEvent,
            type: 'abort',
            reason: (data.reason as string) || 'Stream aborted',
            partialContent: data.partialContent as string | undefined,
          };

        default:
          return null;
      }
    } catch (error) {
      console.warn(`Failed to build event of type ${type}:`, error);
      return null;
    }
  }

  /**
   * Flush remaining buffer and finalize
   */
  public flush(): ParseResult {
    const events: StreamEvent[] = [];
    const errors: StreamParseError[] = [];

    // Try to parse remaining buffer if it contains valid data
    if (this.buffer.trim().startsWith('data:')) {
      const payload = this.buffer.slice(5).trim();
      const result = this.parseEventPayload(payload);
      if (result.event) {
        events.push(result.event);
      }
      if (result.error) {
        errors.push(result.error);
      }
    }

    // Clear buffer after flush
    this.buffer = '';

    return { events, errors, unparsedBuffer: '' };
  }

  /**
   * Reset parser state for new stream
   */
  public reset(newStreamId: string): void {
    this.buffer = '';
    this.chunkIndex = 0;
    this.hasStartEvent = false;
    this.hasCompleteEvent = false;
    this.streamId = newStreamId;
  }

  /**
   * Check if stream lifecycle is valid
   */
  public isValidLifecycle(): { valid: boolean; error?: string } {
    if (!this.hasStartEvent) {
      return { valid: false, error: 'Stream never started' };
    }
    if (!this.hasCompleteEvent) {
      return { valid: false, error: 'Stream not completed' };
    }
    return { valid: true };
  }

  /**
   * Get current buffer state (for debugging)
   */
  public getBufferState(): { buffer: string; chunkIndex: number; hasStart: boolean; hasComplete: boolean } {
    return {
      buffer: this.buffer,
      chunkIndex: this.chunkIndex,
      hasStart: this.hasStartEvent,
      hasComplete: this.hasCompleteEvent,
    };
  }
}

/**
 * Safe stream parser for client-side event handling
 * Wraps the StreamParser to provide additional safety
 */
export class ClientStreamParser {
  private parser: StreamParser;
  private allEvents: StreamEvent[] = [];
  private allErrors: StreamParseError[] = [];

  constructor(streamId: string) {
    this.parser = new StreamParser(streamId);
  }

  public addData(data: Uint8Array): { newEvents: StreamEvent[]; errors: StreamParseError[] } {
    const result = this.parser.parse(data);
    this.allEvents.push(...result.events);
    this.allErrors.push(...result.errors);

    // Filter out duplicate or invalid events
    const validEvents = this.filterValidEvents(result.events);
    return { newEvents: validEvents, errors: result.errors };
  }

  private filterValidEvents(events: StreamEvent[]): StreamEvent[] {
    // Remove any duplicate types that shouldn't appear twice
    const seenTypes = new Set<StreamEventType>();
    return events.filter((event) => {
      if (event.type === 'start' || event.type === 'complete') {
        if (seenTypes.has(event.type)) {
          return false;
        }
        seenTypes.add(event.type);
      }
      return true;
    });
  }

  public getFullContent(): string {
    let content = '';
    for (const event of this.allEvents) {
      if (event.type === 'chunk') {
        content += event.content;
      }
    }
    return content;
  }

  public getAllEvents(): StreamEvent[] {
    return this.allEvents;
  }

  public hasErrors(): boolean {
    return this.allErrors.length > 0;
  }

  public getErrors(): StreamParseError[] {
    return this.allErrors;
  }

  public flush(): void {
    const result = this.parser.flush();
    this.allEvents.push(...result.events);
    this.allErrors.push(...result.errors);
  }

  public reset(newStreamId: string): void {
    this.parser.reset(newStreamId);
    this.allEvents = [];
    this.allErrors = [];
  }
}
