import { RealtimeCourtroomEvent } from './types';

export type CourtroomEventHandler = (event: RealtimeCourtroomEvent) => void;

export class WebSocketEventMesh {
  private handlers = new Map<string, Set<CourtroomEventHandler>>();
  private eventLog: RealtimeCourtroomEvent[] = [];

  public subscribe(channel: string, handler: CourtroomEventHandler): () => void {
    const handlers = this.handlers.get(channel) ?? new Set<CourtroomEventHandler>();
    handlers.add(handler);
    this.handlers.set(channel, handlers);

    return () => {
      handlers.delete(handler);
      if (handlers.size === 0) this.handlers.delete(channel);
    };
  }

  public publish(channel: string, event: RealtimeCourtroomEvent): void {
    this.eventLog.push(event);
    this.handlers.get(channel)?.forEach((handler) => handler(event));
    this.handlers.get('*')?.forEach((handler) => handler(event));
  }

  public getReplay(limit = 50): RealtimeCourtroomEvent[] {
    return this.eventLog.slice(-limit);
  }

  public toWebSocketPayload(event: RealtimeCourtroomEvent): string {
    return JSON.stringify({
      channel: 'courtroom.realtime',
      event,
    });
  }
}

export const courtroomEventMesh = new WebSocketEventMesh();
