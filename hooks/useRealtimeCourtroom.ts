'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  courtroomEventMesh,
  createHearingStateSnapshot,
  createRealtimeCourtroomEvent,
  createTranscriptFragment,
  CourtroomSimulationInput,
  HearingStateSnapshot,
  RealtimeCourtroomEvent,
  selectQuantumRoute,
  TranscriptFragment,
} from '@lib/realtime-courtroom';

export interface RealtimeCourtroomResult {
  isRunning: boolean;
  state: HearingStateSnapshot;
  events: RealtimeCourtroomEvent[];
  transcriptFragments: TranscriptFragment[];
  start: () => void;
  pause: () => void;
  step: () => void;
}

export function useRealtimeCourtroom(input: CourtroomSimulationInput): RealtimeCourtroomResult {
  const [isRunning, setIsRunning] = useState(true);
  const [events, setEvents] = useState<RealtimeCourtroomEvent[]>([]);
  const [transcriptFragments, setTranscriptFragments] = useState<TranscriptFragment[]>([]);
  const [state, setState] = useState<HearingStateSnapshot>(() => createHearingStateSnapshot(input));
  const sequenceRef = useRef(0);
  const inputRef = useRef(input);

  useEffect(() => {
    inputRef.current = input;
    setState(createHearingStateSnapshot(input));
  }, [input]);

  const channel = useMemo(() => `courtroom.${input.mootTitle || 'session'}`, [input.mootTitle]);

  useEffect(() => {
    return courtroomEventMesh.subscribe(channel, (event) => {
      setEvents((prev) => [event, ...prev].slice(0, 12));
      setTranscriptFragments((prev) => [createTranscriptFragment(event), ...prev].slice(0, 8));
    });
  }, [channel]);

  const step = useCallback(() => {
    const snapshot = createHearingStateSnapshot(inputRef.current);
    const branch = selectQuantumRoute(snapshot.branches);
    const event = createRealtimeCourtroomEvent(inputRef.current, branch, sequenceRef.current);
    sequenceRef.current += 1;
    setState(snapshot);
    courtroomEventMesh.publish(channel, event);
  }, [channel]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(step, 2600);
    return () => window.clearInterval(interval);
  }, [isRunning, step]);

  return {
    isRunning,
    state,
    events,
    transcriptFragments,
    start: () => setIsRunning(true),
    pause: () => setIsRunning(false),
    step,
  };
}
