'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CircleDot } from 'lucide-react';
import { getMootDetails } from '@lib/moots/getMootDetails';
import { LitigationStage } from '@lib/litigation';
import { PermissionResolver, LitigationRole, ProceduralAction } from '@lib/quantum-rbac';
import { QuantumCourtFile } from '@lib/court-file';
import { CourtFileVisualizer } from '@components/court-file';
import { useMootStore } from '@store/useMootStore';
import { useTimer } from '@hooks/useTimer';
import { useStreamingJudge } from '@hooks/useStreamingJudge';
import { createStudentEntry, getInitialScore, updateQuantumScore } from '@lib/mocks';
import { rotateJudge, getJudgeNameFromId } from '@lib/judgeClient';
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
  const [argumentSeconds, setArgumentSeconds] = useState(0);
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

  const moot = useMemo(() => (id ? getMootDetails(id) : undefined), [id]);

  const courtFile = useMemo(() => {
    if (!id || !moot) return null;

    const file = new QuantumCourtFile(id);

    // Add some mock data for visualization
    file.addPleading({
      caseId: id,
      title: 'Plaint/Petition',
      filedBy: 'Petitioner',
      timestamp: new Date('2024-01-10'),
      type: 'Plaint',
      content: moot.facts[0] || 'The petitioner alleges a violation of constitutional rights based on the provided facts.',
    });

    file.addPleading({
      caseId: id,
      title: 'Written Statement',
      filedBy: 'Respondent',
      timestamp: new Date('2024-02-15'),
      type: 'Written Statement',
      content: 'The respondent denies any violation and asserts the state action was lawful and necessary.',
    });

    file.advanceStage(LitigationStage.PLEADINGS);
    file.advanceStage(LitigationStage.ISSUES);
    file.advanceStage(LitigationStage.ARGUMENTS);

    return file;
  }, [id, moot]);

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

  // Argument Timer
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    // Only run the timer when the user is expected to be typing
    if (!streaming.isActive) {
      interval = setInterval(() => {
        setArgumentSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setArgumentSeconds(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [streaming.isActive]);
  /**
   * Quantum RBAC Permission Handling
   */
  const userRole = useMemo(
    () => (selectedSide === 'Petitioner' ? LitigationRole.PLAINTIFF_COUNSEL : LitigationRole.DEFENDANT_COUNSEL),
    [selectedSide]
  );

  const permissionResolver = useMemo(
    // This page operates within the ARGUMENTS stage of litigation.
    () => new PermissionResolver(LitigationStage.ARGUMENTS),
    []
  );

  const canPresentArgument = useMemo(
    () => permissionResolver.check(userRole, ProceduralAction.PRESENT_ARGUMENT),
    [permissionResolver, userRole]
  );

  /**
   * Handle form submission and start streaming
   */
  const handleSubmit = async () => {
    if (!input.trim() || !moot || !selectedSide) return;

    setIsSubmitting(true);
    const studentArgument = input.trim();
    setArgumentSeconds(0); // Reset argument timer on submit

    try {
      // Add student entry to transcript
      const studentEntry = createStudentEntry(studentArgument);
      addTranscriptEntry(studentEntry);
      setInput('');

      // Rotate to next judge
      const nextJudgeId = rotateJudge(currentJudgeId as JudgeSideType | null);
      const nextJudgeName = getJudgeNameFromId(nextJudgeId);
      setCurrentJudgeId(nextJudgeId);

      // Start streaming
      await streaming.startStream(studentArgument, nextJudgeId, nextJudgeName);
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
    async (fullResponse: string, judge: string) => {
      setArgumentSeconds(0); // Reset argument timer when judge finishes
      const judgeEntry = {
        speaker: 'Judge' as const,
        message: fullResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        judgeName: judge,
        judgeId: currentJudgeId || undefined,
      };
      addTranscriptEntry(judgeEntry);

      try {
        const updatedScore = await updateQuantumScore(
          score,
          fullResponse,
          transcript.length,
          currentJudgeId ?? undefined
        );
        setScore(updatedScore);
      } catch (error) {
        console.error('Quantum scoring error:', error);
      }

      toast.success(`${judge}: Response recorded.`);
    },
    [addTranscriptEntry, currentJudgeId, score, setScore, toast, transcript.length]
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

      {/* Centered timer for high visibility */}
      <div className="flex justify-center -my-4">
        <Timer seconds={timerSeconds} />
      </div>

      <div className="grid gap-8 xl:grid-cols-[4fr_1fr]">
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
                    disabled={isSubmitting || !input.trim() || streaming.isActive || !canPresentArgument.isAllowed}
                    style={{ opacity: canPresentArgument.isAllowed ? 1 : 0.5, transition: 'opacity 300ms' }}
                    title={!canPresentArgument.isAllowed ? 'Permission to present arguments is not available at this stage.' : 'Submit your argument'}
                  >
                    {isSubmitting ? 'Presenting...' : 'Submit Argument'}
                  </Button>
                  <div className="flex items-center gap-3">
                    {!streaming.isActive && (
                      <Timer
                        seconds={argumentSeconds}
                        label="Argument Time"
                        warningThreshold={120}
                        size="sm"
                      />
                    )}
                    <div className="flex items-center gap-2 text-sm text-white/70">
                      <ArrowRight className="h-4 w-4" />
                      <span>{streaming.isActive ? 'Judge responding...' : 'Judges will rotate.'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Court File Visualizer */}
          {courtFile && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut', delay: 0.2 }}
            >
              <CourtFileVisualizer courtFile={courtFile.getFileState()} />
            </motion.div>
          )}

          {/* Transcript */}
          <TranscriptPanel items={transcript} />

          {/* Streaming Response */}
          <StreamingTranscript
            isStreaming={streaming.isActive}
            streamingResponse={streaming.events[streaming.events.length - 1] || null}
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
