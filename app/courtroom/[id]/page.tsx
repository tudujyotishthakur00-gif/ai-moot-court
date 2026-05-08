'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CircleDot } from 'lucide-react';
import { getMootById } from '@services/mootService';
import { useMootStore } from '@store/useMootStore';
import { useTimer } from '@hooks/useTimer';
import { useStreamingJudge } from '@hooks/useStreamingJudge';
import { createStudentEntry, getInitialScore, updateMockScore } from '@lib/mocks';
import { rotateJudge } from '@lib/judgeClient';
import type { JudgeSideType } from '@lib/judgeClient';
import { StreamingTranscript } from '@components/courtroom/StreamingTranscript';
import { useToast } from '@design-system/Toast';
import { TopNavbar } from '@components/ui/TopNavbar';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { JudgePanel } from '@components/courtroom/JudgePanel';
import { TranscriptPanel } from '@components/courtroom/TranscriptPanel';
import { ScoreCard } from '@components/ui/ScoreCard';
import { Timer } from '@components/ui/Timer';

export default function CourtroomPage() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id ?? '';
  const router = useRouter();
  const [input, setInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Zustand store
  const selectedSide = useMootStore((state) => state.selectedSide);
  const selectedMootId = useMootStore((state) => state.selectedMootId);
  const setSelectedMoot = useMootStore((state) => state.setSelectedMoot);
  const setSelectedSide = useMootStore((state) => state.setSelectedSide);
  const transcript = useMootStore((state) => state.transcript);
  const addTranscriptEntry = useMootStore((state) => state.addTranscriptEntry);
  const timerSeconds = useMootStore((state) => state.timerSeconds);
  const setTimerSeconds = useMootStore((state) => state.setTimerSeconds);
  const score = useMootStore((state) => state.score);
  const setScore = useMootStore((state) => state.setScore);
  const currentJudgeId = useMootStore((state) => state.currentJudgeId);
  const setCurrentJudgeId = useMootStore((state) => state.setCurrentJudgeId);
  const _hydrated = useMootStore((state) => state._hydrated);

  const moot = useMemo(() => (id ? getMootById(id) : undefined), [id]);

  // Streaming state machine
  const streaming = useStreamingJudge(
    moot && selectedSide && currentJudgeId
      ? {
          mootTitle: moot.title,
          selectedSide,
          judgeId: currentJudgeId as JudgeSideType,
          judgeName: currentJudgeId,
          transcript,
        }
      : {
          mootTitle: '',
          selectedSide: 'Petitioner',
          judgeId: 'CHIEF_JUSTICE',
          judgeName: 'Chief Justice',
          transcript: [],
        }
  );

  // Initialize
  useEffect(() => {
    if (!moot || !_hydrated) return;
    if (selectedMootId !== moot.id) {
      setSelectedMoot(moot.id);
    }
    if (!score.total) {
      setScore(getInitialScore());
    }
    if (!selectedSide) {
      router.push(`/moots/${moot.id}`);
    }
    if (!currentJudgeId) {
      setCurrentJudgeId('CHIEF_JUSTICE');
    }
  }, [moot, selectedMootId, selectedSide, router, setSelectedMoot, setScore, score.total, _hydrated, currentJudgeId, setCurrentJudgeId]);

  useEffect(() => {
    toast.info('Courtroom is live. Prepare your argument for the bench.');
  }, [toast]);

  const handleTick = useCallback(
    (seconds: number) => {
      setTimerSeconds(timerSeconds + seconds);
    },
    [setTimerSeconds, timerSeconds]
  );

  useTimer(handleTick, true);

  /**
   * Handle form submission and start streaming
   */
  const handleSubmit = async () => {
    if (!input.trim() || !moot || !selectedSide) return;

    setIsSubmitting(true);
    const studentArgument = input.trim();

    try {
      // Add student entry to transcript
      const studentEntry = createStudentEntry(studentArgument);
      addTranscriptEntry(studentEntry);
      setInput('');

      // Rotate to next judge
      const nextJudgeId = rotateJudge(currentJudgeId as JudgeSideType | null);
      setCurrentJudgeId(nextJudgeId);

      // Start streaming
      await streaming.startStream(studentArgument);
    } catch (error) {
      console.error('Error submitting argument:', error);
      toast.error('Failed to process argument. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Handle stream completion
   */
  const handleStreamComplete = useCallback(
    (fullResponse: string, judge: string) => {
      const judgeEntry = {
        speaker: 'Judge' as const,
        message: fullResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        judgeName: judge,
        judgeId: currentJudgeId,
      };
      addTranscriptEntry(judgeEntry);
      setScore(updateMockScore(score));
      toast.success(`${judge}: Response recorded.`);
    },
    [addTranscriptEntry, setScore, score, currentJudgeId, toast]
  );

  /**
   * Handle stream abort
   */
  const handleAbortStream = useCallback(() => {
    streaming.abortStream();
    toast.warning('Stream cancelled.');
  }, [streaming, toast]);

  /**
   * Handle retry
   */
  const handleRetryStream = useCallback(async () => {
    toast.info('Retrying...');
    await streaming.retryStream();
  }, [streaming, toast]);

  // Render states
  if (!_hydrated) {
    return (
      <div className="py-24 text-center text-white">
        <p className="text-xl font-semibold">Loading courtroom...</p>
      </div>
    );
  }

  if (!moot) {
    return (
      <div className="py-24 text-center text-white">
        <p className="text-xl font-semibold">Moot not found.</p>
      </div>
    );
  }

  if (!selectedSide) {
    router.push(`/moots/${moot.id}`);
    return null;
  }

  return (
    <main className="grid gap-10 py-8 text-white">
      <TopNavbar
        title={moot.title}
        subtitle={`${selectedSide} side active • ${moot.articles.join(', ')}`}
        action={
          <Button variant="secondary" onClick={() => router.push('/results/' + moot.id)}>
            Exit
          </Button>
        }
      />

      <div className="grid gap-8 xl:grid-cols-[0.92fr_1.1fr]">
        <div className="space-y-8">
          {/* Moot Context */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur-xl"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.36em] text-court-gold/80">Oral Argument</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Courtroom Library</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm text-white/80">
                <CircleDot className="h-4 w-4 text-court-gold" /> {selectedSide}
              </div>
            </div>
            <div className="space-y-4 rounded-[2rem] border border-white/10 bg-black/30 p-6 text-white/80">
              <p>{moot.facts[0]}</p>
              <p>{moot.issues[0]}</p>
            </div>
          </motion.div>

          {/* Bench and Submission */}
          <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
            <JudgePanel bench={moot.bench} />
            <Card>
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.4em] text-court-gold/80">Open Floor</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">Submit your argument</h3>
                  </div>
                  <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/70">
                    {selectedSide}
                  </span>
                </div>

                {/* Argument Textarea */}
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  disabled={streaming.isActive}
                  rows={5}
                  className="w-full resize-none rounded-3xl border border-white/10 bg-black/40 p-4 text-sm text-white outline-none transition focus:border-court-gold/70 focus:ring-2 focus:ring-court-gold/20 disabled:opacity-50"
                  placeholder="Compose a concise argument for the bench..."
                />

                {/* Controls */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting || !input.trim() || streaming.isActive}
                  >
                    {isSubmitting ? 'Presenting...' : 'Submit Argument'}
                  </Button>
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <ArrowRight className="h-4 w-4" />
                    {streaming.isActive ? 'Judge responding...' : 'Judges will rotate and respond.'}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Transcript */}
          <TranscriptPanel items={transcript} />

          {/* Streaming Response */}
          <StreamingTranscript
            isStreaming={streaming.isActive}
            streamingResponse={streaming.contentBuffer ? { type: 'chunk', content: streaming.contentBuffer } as any : null}
            onComplete={handleStreamComplete}
            onAbort={handleAbortStream}
            onRetry={handleRetryStream}
            error={streaming.error}
            canRetry={streaming.canRetry}
          />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Scores */}
          <div className="grid gap-6">
            <ScoreCard title="Total Score" value={score.total} max={90} />
            <ScoreCard title="Clarity" value={score.clarity} max={20} />
            <ScoreCard title="Structure" value={score.structure} max={20} />
            <ScoreCard title="Precedent" value={score.precedent} max={25} />
            <ScoreCard title="Presence" value={score.presence} max={25} />
          </div>

          {/* Timer */}
          <Timer seconds={timerSeconds} />

          {/* Session Info */}
          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.4em] text-court-gold/80">Session Stats</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">Performance Pulse</h3>
                </div>
              </div>
              <div className="space-y-3 text-sm text-white/75">
                <p>Keep arguments precise and anchored in precedent.</p>
                <p>Watch the transcript flow for judge reaction patterns.</p>
                <p>Use the score breakdown to sharpen your next round.</p>
              </div>

              {/* Stream Status */}
              {streaming.state !== 'idle' && (
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-xs text-white/60">
                    <strong>Stream Status:</strong> {streaming.state}
                  </p>
                  {streaming.progress.characters > 0 && (
                    <p className="text-xs text-white/60 mt-1">
                      {streaming.progress.characters} chars received
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}
