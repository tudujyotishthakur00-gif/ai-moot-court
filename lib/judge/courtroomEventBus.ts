import type { AnyCourtroomEvent } from './courtroomStateTypes';

type EventListener = (event: AnyCourtroomEvent) => Promise<void> | void;

/**
 * A simple, in-memory event bus for decoupling courtroom systems.
 * Subsystems can publish events and subscribe to events they care about.
 * This is the core of the reactive architecture.
 */
export class CourtroomEventBus {
  private listeners: Map<AnyCourtroomEvent['type'], EventListener[]> = new Map();

  /**
   * Subscribes a listener function to a specific event type.
   * @param eventType The type of event to listen for.
   * @param listener The callback function to execute when the event is published.
   */
  public subscribe(eventType: AnyCourtroomEvent['type'], listener: EventListener): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(listener);
  }

  /**
   * Publishes an event, triggering all subscribed listeners.
   * @param event The event to publish.
   */
  public async publish(event: AnyCourtroomEvent): Promise<void> {
    const eventListeners = this.listeners.get(event.type) || [];
    await Promise.all(eventListeners.map(listener => listener(event)));
  }
}