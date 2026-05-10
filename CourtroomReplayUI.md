# Frontend: Courtroom Replay & Event Inspector

This document outlines the UI components needed to support the new event-sourced architecture, specifically for replaying hearings and inspecting individual events.

## 1. Component: `CourtroomEventFeed`

This component will replace or augment the `CourtroomHistorySidebar`. It will display a live, filterable feed of all `CourtroomEvent` objects.

**Location**: `components/courtroom/CourtroomEventFeed.tsx`

### Features

-   **Live Updates**: Subscribes to a real-time feed of events for the current hearing.
-   **Event Inspector**: Each event in the feed is clickable, opening a modal (`EventInspectorDialog`) that shows the raw JSON payload of the event. This is invaluable for debugging and understanding the system's inner workings.
-   **Filtering**: Users can filter the feed by event type (e.g., show only `OBJECTION_RAISED` and `OBJECTION_RULED` events).
-   **Rich Display**: Each event type has a custom rendered view, similar to the `courtroomHistorySidebar`, but more detailed. For example, a `CONTRADICTION_DETECTED` event would clearly show `sourceA` and `sourceB`.

## 2. Component: `HearingReplayControls`

This component provides a VCR-like interface for replaying a completed hearing.

**Location**: `components/replay/HearingReplayControls.tsx`

### How it Works

The replay system works by fetching the *entire event log* for a hearing and then re-rendering the UI as if those events were happening in real-time.

1.  **State Reconstruction**: A frontend state hook, `useReplayEngine`, will hold the full event log and a "current event index".
2.  **Reducer Logic**: The hook will have a reducer that is functionally identical to the backend's `reduceEventsToState`. As the user steps through events, this reducer calculates the `CourtSessionState` at that specific point in time.
3.  **UI Prop-Drilling**: All UI components (`EvidencePanel`, `ProceduralTimelineTracker`, etc.) will receive their state from the `useReplayEngine` hook instead of a live feed.

### Features

-   **Timeline Scrubber**: A slider that represents the entire hearing timeline. Dragging the scrubber sets the "current event index" and instantly updates the entire UI to reflect the state at that moment.
-   **Play/Pause Button**: Automatically advances through the event log at a configurable speed (e.g., 1x, 2x, 4x).
-   **Step Forward/Backward**: Move one event at a time.
-   **Jump to Stage**: Buttons to jump directly to the start of a specific `HearingStage` (e.g., "Jump to Cross-Examination").

### Example JSX Structure

```jsx
const HearingReplayControls = ({ replayEngine }) => {
  return (
    <div className="replay-controls">
      <button onClick={replayEngine.jumpToStart}>|&lt;</button>
      <button onClick={replayEngine.stepBackward}>&lt;</button>
      <button onClick={replayEngine.togglePlayPause}>
        {replayEngine.isPlaying ? 'Pause' : 'Play'}
      </button>
      <button onClick={replayEngine.stepForward}>&gt;</button>
      <button onClick={replayEngine.jumpToEnd}>&gt;|</button>
      
      <input 
        type="range" 
        min="0" 
        max={replayEngine.totalEvents - 1} 
        value={replayEngine.currentIndex}
        onChange={e => replayEngine.scrubTo(parseInt(e.target.value))}
      />
    </div>
  );
};
```