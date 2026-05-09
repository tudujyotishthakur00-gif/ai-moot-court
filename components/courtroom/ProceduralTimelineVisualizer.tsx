'use client';

import { ProceduralPath, TimelineEvent } from '@lib/procedural-quantum';
import { CheckCircle, GitBranch, GitCommitHorizontal, LoaderCircle, Milestone } from 'lucide-react';

interface TimelineItemProps {
  event: TimelineEvent;
  isFirst: boolean;
  isLast: boolean;
  type: 'historical' | 'predicted';
}

function TimelineItem({ event, isFirst, isLast, type }: TimelineItemProps) {
  const isHistorical = type === 'historical';

  const icon = isHistorical ? (
    <CheckCircle className="w-5 h-5 text-green-400" />
  ) : (
    <Milestone className="w-5 h-5 text-cyan-400" />
  );

  const titleColor = isHistorical ? 'text-gray-200' : 'text-cyan-300';
  const descriptionColor = isHistorical ? 'text-gray-400' : 'text-cyan-500';
  const lineStyle = isHistorical ? 'bg-white/20' : 'border-l-2 border-dashed border-cyan-500/50';

  return (
    <div className="flex gap-4">
      {/* Icon and vertical line */}
      <div className="relative flex flex-col items-center">
        {!isFirst && <div className={`w-px h-4 ${isHistorical ? 'bg-white/20' : 'bg-transparent'}`}></div>}
        <div className="z-10 bg-court-bg p-1 rounded-full">{icon}</div>
        {!isLast && <div className={`flex-grow w-px ${lineStyle}`}></div>}
      </div>

      {/* Content */}
      <div className="pb-6">
        <p className={`font-semibold ${titleColor}`}>{event.title}</p>
        <p className={`text-sm mt-1 ${descriptionColor}`}>{event.description}</p>
        <div className="text-xs text-gray-500 mt-2 flex items-center gap-4">
          <span>
            Entropy: <span className="font-mono text-gray-400">{event.proceduralEntropyScore.toFixed(2)}</span>
          </span>
          <span>
            Weight: <span className="font-mono text-gray-400">{event.quantumWeight.toFixed(2)}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

interface ProceduralTimelineVisualizerProps {
  timeline: TimelineEvent[];
  predictedPaths: ProceduralPath[];
  isLoading?: boolean;
}

export function ProceduralTimelineVisualizer({
  timeline,
  predictedPaths,
  isLoading = false,
}: ProceduralTimelineVisualizerProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-10 text-gray-400">
        <LoaderCircle className="w-6 h-6 animate-spin mr-3" />
        <span>Simulating Procedural Paths...</span>
      </div>
    );
  }

  return (
    <div className="p-6 bg-black/20 border border-white/10 rounded-2xl shadow-lg">
      <div className="flex items-center gap-3">
        <GitCommitHorizontal className="w-5 h-5 text-court-gold" />
        <h3 className="text-lg font-semibold text-court-gold/90">Procedural Timeline</h3>
      </div>
      <div className="mt-4">
        {/* --- Historical Timeline --- */}
        {timeline.map((event, index) => (
          <TimelineItem
            key={event.id}
            event={event}
            isLast={index === timeline.length - 1 && predictedPaths.length === 0}
            isFirst={index === 0}
            type="historical"
          />
        ))}

        {/* --- Predicted Futures --- */}
        {predictedPaths.length > 0 && (
          <div className="relative">
            {/* Vertical line from last historical item */}
            <div className="absolute left-[12px] top-0 h-full w-px bg-white/20"></div>

            <div className="flex items-start gap-4 pl-[3.25rem]">
              {predictedPaths.map((path, pathIndex) => (
                <div key={pathIndex} className="flex-1 border-l-2 border-dashed border-cyan-500/30 pl-4 py-4 rounded-r-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <GitBranch className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span className="text-xs font-semibold text-cyan-300">
                      Path {pathIndex + 1} ({(path.overallProbability * 100).toFixed(0)}% chance)
                    </span>
                  </div>
                  <div className="space-y-2">
                    {path.path.map((event, eventIndex) => (
                      <TimelineItem
                        key={event.id}
                        event={event}
                        isLast={eventIndex === path.path.length - 1}
                        isFirst={eventIndex === 0}
                        type="predicted"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

```

### How to Use the Component

You can now integrate this component into your courtroom UI. First, you would instantiate the `ProceduralTimelineManager` and then pass its state to the visualizer.

Here is a conceptual example of how you might use it in a React component like `app/courtroom/[id]/page.tsx`:

```jsx
import { useMemo, useState } from 'react';
import { ProceduralTimelineManager } from '@lib/procedural-quantum';
import { ProceduralTimelineVisualizer } from '@components/courtroom/ProceduralTimelineVisualizer';

function CourtroomUI() {
  // Initialize the manager for the current case
  const manager = useMemo(() => new ProceduralTimelineManager('Writ-2024-001'), []);

  // In a real app, you'd update this state when the case progresses
  const [timeline, setTimeline] = useState(manager.timeline);
  const [predictedPaths, setPredictedPaths] = useState(manager.predictFuturePaths());

  return (
    <div>
      {/* ... other courtroom components ... */}

      <ProceduralTimelineVisualizer
        timeline={timeline}
        predictedPaths={predictedPaths}
      />
    </div>
  );
}
```

This component provides a clear and engaging way to display the complex procedural simulations, significantly enhancing the educational and immersive value of the AI Moot Court.

<!--
[PROMPT_SUGGESTION]Integrate the `ProceduralTimelineVisualizer` into the main courtroom page.[/PROMPT_SUGGESTION]
[PROMPT_SUGGESTION]Add a feature to the visualizer to highlight the most probable future path.[/PROMPT_SUGGESTION]
-->