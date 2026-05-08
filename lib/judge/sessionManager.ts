/**
 * Session Manager - Manages stream lifecycle and prevents race conditions
 * Ensures only one concurrent stream per session
 * Handles proper cleanup and recovery
 */

import { randomUUID } from 'crypto';
import { StreamSession, JudgePersonaId, StreamingState, STREAMING_CONFIG } from './types';

export class StreamSessionManager {
  private activeSessions: Map<string, StreamSession> = new Map();
  private sessionIdByContext: Map<string, string> = new Map(); // Maps courtroom ID to session ID
  private readonly maxConcurrentStreams = STREAMING_CONFIG.MAX_CONCURRENT_STREAMS;

  /**
   * Create a new stream session
   * Returns null if a stream is already active for this context
   */
  public createSession(
    courtroomId: string,
    judgeId: JudgePersonaId,
    judgeName: string,
    abortController?: AbortController
  ): StreamSession | null {
    // Check if there's already an active session for this courtroom
    const existingSessionId = this.sessionIdByContext.get(courtroomId);
    if (existingSessionId) {
      const existingSession = this.activeSessions.get(existingSessionId);
      if (existingSession && existingSession.status === 'active') {
        console.warn(
          `Stream already active for courtroom ${courtroomId}. Aborting previous stream.`
        );
        this.abortSession(existingSessionId, 'New stream initiated');
      }
    }

    const sessionId = randomUUID();
    const now = Date.now();

    const session: StreamSession = {
      id: sessionId,
      judgeId,
      judgeName,
      startedAt: now,
      status: 'active',
      events: [],
      contentBuffer: '',
      chunkCount: 0,
      abortController,
    };

    this.activeSessions.set(sessionId, session);
    this.sessionIdByContext.set(courtroomId, sessionId);

    // Auto-cleanup after timeout
    setTimeout(() => {
      const sess = this.activeSessions.get(sessionId);
      if (sess && sess.status === 'active') {
        console.warn(`Stream ${sessionId} timed out. Cleaning up.`);
        this.completeSession(sessionId, 'timeout');
      }
    }, STREAMING_CONFIG.STREAM_TIMEOUT);

    return session;
  }

  /**
   * Get active session
   */
  public getSession(sessionId: string): StreamSession | null {
    const session = this.activeSessions.get(sessionId);
    if (!session) return null;

    // Return null if session is no longer active
    if (session.status !== 'active') return null;

    return session;
  }

  /**
   * Get session by courtroom ID
   */
  public getSessionByContext(courtroomId: string): StreamSession | null {
    const sessionId = this.sessionIdByContext.get(courtroomId);
    if (!sessionId) return null;
    return this.getSession(sessionId);
  }

  /**
   * Check if there's an active stream for a courtroom
   */
  public hasActiveStream(courtroomId: string): boolean {
    const sessionId = this.sessionIdByContext.get(courtroomId);
    if (!sessionId) return false;

    const session = this.activeSessions.get(sessionId);
    return session?.status === 'active' || false;
  }

  /**
   * Add event to session
   */
  public addEvent(sessionId: string, event: any): boolean {
    const session = this.getSession(sessionId);
    if (!session) {
      console.warn(`Session ${sessionId} not found or not active`);
      return false;
    }

    session.events.push(event);

    // Update buffer for content events
    if (event.type === 'chunk' && event.content) {
      session.contentBuffer += event.content;
      session.chunkCount++;
    }

    return true;
  }

  /**
   * Complete a session
   */
  public completeSession(sessionId: string, reason: string = 'completed'): StreamSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    session.status = 'completed';
    session.endedAt = Date.now();

    console.log(`Session ${sessionId} completed. Reason: ${reason}`);

    // Clean up controller if it exists
    if (session.abortController) {
      try {
        session.abortController.abort();
      } catch {
        // Already aborted
      }
    }

    return session;
  }

  /**
   * Mark session as error
   */
  public errorSession(sessionId: string, error: string): StreamSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    session.status = 'error';
    session.endedAt = Date.now();

    console.error(`Session ${sessionId} encountered error: ${error}`);

    // Clean up controller
    if (session.abortController) {
      try {
        session.abortController.abort();
      } catch {
        // Already aborted
      }
    }

    return session;
  }

  /**
   * Abort a session
   */
  public abortSession(sessionId: string, reason: string): StreamSession | null {
    const session = this.getSession(sessionId);
    if (!session) return null;

    session.status = 'aborted';
    session.endedAt = Date.now();

    console.log(`Session ${sessionId} aborted. Reason: ${reason}`);

    // Trigger abort controller
    if (session.abortController) {
      try {
        session.abortController.abort();
      } catch {
        // Already aborted
      }
    }

    return session;
  }

  /**
   * Get session content
   */
  public getSessionContent(sessionId: string): string | null {
    const session = this.getSession(sessionId);
    if (!session) return null;
    return session.contentBuffer;
  }

  /**
   * Validate session lifecycle
   */
  public validateLifecycle(sessionId: string): { valid: boolean; error?: string } {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      return { valid: false, error: 'Session not found' };
    }

    // Check for proper event sequence
    const types = session.events.map((e) => e.type);

    // Must start with 'start' event
    if (types[0] !== 'start') {
      return { valid: false, error: 'Session did not start properly' };
    }

    // Must end with 'complete' or 'error'
    const lastType = types[types.length - 1];
    if (!['complete', 'error', 'abort'].includes(lastType)) {
      return { valid: false, error: 'Session did not complete properly' };
    }

    // No duplicate start events
    const startCount = types.filter((t) => t === 'start').length;
    if (startCount > 1) {
      return { valid: false, error: 'Duplicate start events detected' };
    }

    return { valid: true };
  }

  /**
   * Get session stats
   */
  public getSessionStats(sessionId: string) {
    const session = this.activeSessions.get(sessionId);
    if (!session) return null;

    const duration = session.endedAt ? session.endedAt - session.startedAt : Date.now() - session.startedAt;

    return {
      sessionId,
      judge: session.judgeName,
      status: session.status,
      startedAt: new Date(session.startedAt),
      endedAt: session.endedAt ? new Date(session.endedAt) : null,
      duration,
      contentLength: session.contentBuffer.length,
      chunkCount: session.chunkCount,
      eventCount: session.events.length,
    };
  }

  /**
   * Clean up old sessions
   */
  public cleanup(): void {
    const now = Date.now();
    const maxAge = STREAMING_CONFIG.STREAM_TIMEOUT * 2; // Keep for 2x timeout

    for (const [sessionId, session] of this.activeSessions.entries()) {
      const age = now - session.startedAt;
      if (age > maxAge && session.status !== 'active') {
        this.activeSessions.delete(sessionId);

        // Also clean up context mapping
        for (const [contextId, sid] of this.sessionIdByContext.entries()) {
          if (sid === sessionId) {
            this.sessionIdByContext.delete(contextId);
          }
        }
      }
    }
  }

  /**
   * Get all active sessions (for monitoring)
   */
  public getAllActiveSessions(): StreamSession[] {
    return Array.from(this.activeSessions.values()).filter((s) => s.status === 'active');
  }

  /**
   * Clear all sessions (for testing/reset)
   */
  public clear(): void {
    for (const session of this.activeSessions.values()) {
      if (session.abortController) {
        try {
          session.abortController.abort();
        } catch {
          // Already aborted
        }
      }
    }
    this.activeSessions.clear();
    this.sessionIdByContext.clear();
  }
}

// Singleton instance
let managerInstance: StreamSessionManager | null = null;

export function getStreamSessionManager(): StreamSessionManager {
  if (!managerInstance) {
    managerInstance = new StreamSessionManager();

    // Periodic cleanup
    setInterval(() => {
      managerInstance?.cleanup();
    }, 30000); // Every 30 seconds
  }

  return managerInstance;
}

/**
 * Reset manager (for testing)
 */
export function resetStreamSessionManager(): void {
  if (managerInstance) {
    managerInstance.clear();
  }
  managerInstance = null;
}
