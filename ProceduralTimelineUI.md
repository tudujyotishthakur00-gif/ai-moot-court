# Frontend: Procedural Timeline UI

This document outlines the implementation plan for the frontend components that visualize the state of the `ProceduralTimelineEngine`.

## 1. Core Component: `ProceduralTimelineTracker`

This React component will be the main UI for displaying the hearing's progress.

**Location**: `components/courtroom/ProceduralTimelineTracker.tsx`

### Props

```typescript
import type { ProceduralEvent } from '@lib/procedural-timeline/proceduralTimelineTypes';
import { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

interface ProceduralTimelineTrackerProps {
  history: readonly ProceduralEvent[];
  currentStage: HearingStage;
  allStages: HearingStage[]; // To render all possible stages in order
}
```

### Logic

1.  The component receives the `history`, `currentStage`, and a list of `allStages` in order.
2.  It maps over `allStages` to render a list item for each stage.
3.  For each stage, it determines its status:
    *   **Completed**: If the stage exists in the `history` and is not the `currentStage`.
    *   **Active**: If the stage is the `currentStage`.
    *   **Upcoming**: If the stage does not yet exist in the `history`.

### Example JSX Structure

```jsx
import { CheckCircle, RadioButtonChecked, RadioButtonUnchecked } from '@mui/icons-material';

const ProceduralTimelineTracker = ({ history, currentStage, allStages }) => {
  const completedStages = new Set(history.map(event => event.stage));

  return (
    <div className="timeline-tracker">
      <h3>Hearing Progress</h3>
      <ul>
        {allStages.map(stage => {
          const isCompleted = completedStages.has(stage) && stage !== currentStage;
          const isActive = stage === currentStage;

          let statusIcon;
          if (isCompleted) {
            statusIcon = <CheckCircle color="success" />;
          } else if (isActive) {
            statusIcon = <RadioButtonChecked color="primary" />;
          } else {
            statusIcon = <RadioButtonUnchecked color="disabled" />;
          }

          return (
            <li key={stage} className={isActive ? 'active' : isCompleted ? 'completed' : 'upcoming'}>
              {statusIcon}
              <span>{stage.replace(/_/g, ' ')}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
```

## 2. Data Fetching and State Management

The parent component (e.g., `app/courtroom/[id]/page.tsx`) will be responsible for:
1.  Instantiating or retrieving the `ProceduralTimelineEngine` for the current hearing using `ProceduralTimelineEngine.getEngine(hearingId)`.
2.  Passing the `engine.getHistory()` and `engine.getCurrentStage()` as props to the `ProceduralTimelineTracker`.
3.  When a procedural change occurs (e.g., a judge advances the stage), the parent component will call `engine.moveToStage(...)` and trigger a re-render with the updated state.

This approach provides a clear, real-time visualization of the courtroom's procedural flow, directly driven by the new backend engine.