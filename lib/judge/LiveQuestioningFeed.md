# Frontend: Live Questioning Feed

This document outlines the implementation plan for a frontend component that visualizes the dynamic questioning from the AI judge, including follow-up chains.

## 1. Core Component: `LiveQuestioningFeed`

This React component will display the judge's questions and the advocate's answers in a threaded, conversational format.

**Location**: `components/courtroom/LiveQuestioningFeed.tsx`

### Props

```typescript
import type { AnyHearingEvent } from '@lib/hearing-state/hearingStateTypes';
import type { JudgePersonaId } from '@lib/judge/types';

interface LiveQuestioningFeedProps {
  // The full, ordered log of all hearing events
  eventLog: readonly AnyHearingEvent[];
}
```

### Logic & Features

1.  **Data Transformation**: The component will receive the flat `eventLog`. It will use a `useMemo` hook to transform this log into a structured, hierarchical format, grouping advocate answers under the judicial questions they respond to. This creates the "follow-up chain".

2.  **Event Grouping**:
    -   It will iterate through the `eventLog`.
    -   When it finds a `JUDICIAL_REACTION` (a question), it starts a new thread.
    -   Subsequent `ARGUMENT_MADE` events (answers) are nested under that question until a new `JUDICIAL_REACTION` is found.
    -   The `observation.followUpToEventId` property (from the backend) can be used to visually link a new question to a previous answer, creating a clear visualization of the conversational chain.

3.  **Judge Indicator Badges**: Each judicial question will be displayed with a badge indicating which judge is speaking (e.g., "Chief Justice", "Justice Rao"). This can be derived from the `judgeId` associated with the API call that generated the question.

4.  **Follow-up Chain Visualization**:
    -   Use indentation or connecting lines (CSS pseudo-elements like `::before`) to visually represent the question-answer-follow-up structure.
    -   Questions that are follow-ups can have a small "reply" icon.

### Example JSX Structure

```jsx
import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';

// A helper to get judge details from their ID
const getJudgeDetails = (judgeId: JudgePersonaId) => {
  // ... returns { name: 'Chief Justice', avatar: 'CJ' }
};

const QuestioningFeed = ({ eventLog }) => {
  // ... logic to transform eventLog into a threaded structure ...
  const threadedLog = useMemo(() => { /* ... */ }, [eventLog]);

  return (
    <Box>
      {threadedLog.map(thread => (
        <Paper key={thread.question.eventId} elevation={2} sx={{ mb: 2, p: 2 }}>
          {/* Judge's Question */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar>{getJudgeDetails(thread.question.judgeId).avatar}</Avatar>
            <Box>
              <Chip label={getJudgeDetails(thread.question.judgeId).name} size="small" />
              <Typography variant="body1" sx={{ mt: 1 }}>
                {thread.question.payload.observation}
              </Typography>
            </Box>
          </Box>

          {/* Advocate's Answer */}
          {thread.answer && (
            <Box sx={{ mt: 2, pl: 6, borderLeft: '2px solid #eee' }}>
              <Typography variant="body2" color="text.secondary">Advocate replied:</Typography>
              <Typography variant="body1" fontStyle="italic">
                {thread.answer.payload.text}
              </Typography>
            </Box>
          )}
        </Paper>
      ))}
    </Box>
  );
};
```

## 2. Integration

-   The main courtroom page (`app/courtroom/[id]/page.tsx`) will fetch the `eventLog` from the `HearingStateManager`.
-   It will pass this `eventLog` to the `LiveQuestioningFeed` component.
-   The feed will automatically update as new events are added to the log, providing a live view of the hearing's core dialogue.