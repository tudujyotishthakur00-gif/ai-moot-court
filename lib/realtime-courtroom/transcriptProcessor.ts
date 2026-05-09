import type { TranscriptEntry } from '@types';
import { RealtimeCourtroomEvent, TranscriptFragment } from './types';

export function createTranscriptFragment(event: RealtimeCourtroomEvent): TranscriptFragment {
  const speakerBySource: Record<RealtimeCourtroomEvent['source'], string> = {
    judge: 'Judge',
    counsel: 'Counsel',
    opponent: 'Opponent',
    clerk: 'Court Clerk',
    procedure: 'Procedure',
  };

  return {
    speaker: speakerBySource[event.source],
    message: event.message,
    timestamp: event.timestamp,
    eventId: event.id,
  };
}

export function mergeParallelTranscript(
  transcript: TranscriptEntry[],
  fragments: TranscriptFragment[]
): TranscriptEntry[] {
  const existing = new Set(transcript.map((entry) => `${entry.timestamp}-${entry.message}`));
  const additions = fragments
    .filter((fragment) => !existing.has(`${fragment.timestamp}-${fragment.message}`))
    .map((fragment) => ({
      speaker: fragment.speaker === 'Judge' ? 'Judge' as const : 'Student' as const,
      message: fragment.message,
      timestamp: fragment.timestamp,
      judgeName: fragment.speaker === 'Judge' ? 'Bench' : undefined,
      judgeId: fragment.eventId,
    }));

  return [...transcript, ...additions];
}
