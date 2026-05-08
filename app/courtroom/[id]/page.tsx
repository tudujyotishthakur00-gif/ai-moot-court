'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, CircleDot, ShieldCheck } from 'lucide-react';
import { getMootById } from '@services/mootService';
import { useMootStore } from '@store/useMootStore';
import { useTimer } from '@hooks/useTimer';
import { createStudentEntry, getInitialScore, updateMockScore } from '@lib/mocks';
import {
  callStreamingJudgeAPI,
  StreamingJudgeResponse,
  rotateJudge,
} from '@lib/judgeClient';
import { StreamingTranscript } from '@components/courtroom/StreamingTranscript';
import type { JudgeSideType } from '@lib/judgeClient';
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
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingResponse, setStreamingResponse] = useState<StreamingJudgeResponse | null>(null);
  const { toast } = useToast();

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
  const resetCourtroom = useMootStore((state) => state.resetCourtroom);
  const _hydrated = useMootStore((state) => state._hydrated);

  const moot = useMemo(() => (id ? getMootById(id) : undefined), [id]);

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
  }, [moot, selectedMootId, selectedSide, router, setSelectedMoot, setScore, score.total, _hydrated]);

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

  const handleSubmit = async () => {
    if (!input.trim() || !moot || !selectedSide) return;
    setIsSubmitting(true);
    const studentEntry = createStudentEntry(input);
    addTranscriptEntry(studentEntry);
    setInput('');

    try {
      // Rotate judge for this response
      const nextJudgeId = rotateJudge(currentJudgeId as JudgeSideType | null);
      setCurrentJudgeId(nextJudgeId);

      // Start streaming judge response
      setIsStreaming(true);
      setStreamingResponse(null);

      await callStreamingJudgeAPI(
        input,
        nextJudgeId,
        moot.title,
        moot.articles,
        selectedSide,
        [...transcript, studentEntry],
        (response: StreamingJudgeResponse) => {
          setStreamingResponse(response);

          if (response.type === 'complete') {
            if (response.content && response.judge) {
              // Add completed judge response to transcript
              const judgeEntry = {
                speaker: 'Judge' as const,
                message: response.content,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                judgeName: response.judge,
                judgeId: nextJudgeId,
              };
              addTranscriptEntry(judgeEntry);

              // Update score contextually based on response quality
              setScore(updateMockScore(score));

              toast.success(`${response.judge}: Question posed to the bench.`);
            }
            
            // Stop streaming
            setIsStreaming(false);
            setStreamingResponse(null);
          } else if (response.type === 'error') {
            setIsStreaming(false);
            setStreamingResponse(null);
            toast.error('Failed to get judge response. Please try again.');
          }
        }
      );
    } catch (error) {
      console.error('Error starting streaming:', error);
      setIsStreaming(false);
      setStreamingResponse(null);
      toast.error('Failed to start judge response. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  rows={5}
                  className="w-full resize-none rounded-3xl border border-white/10 bg-black/40 p-4 text-sm text-white outline-none transition focus:border-court-gold/70 focus:ring-2 focus:ring-court-gold/20"
                  placeholder="Compose a concise argument for the bench..."
                />
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Button onClick={handleSubmit} disabled={isSubmitting || !input.trim()}>
                    {isSubmitting ? 'Presenting...' : 'Submit Argument'}
                  </Button>
                  <div className="flex items-center gap-3 text-sm text-white/70">
                    <ArrowRight className="h-4 w-4" />
                    Judges will rotate and respond.
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <TranscriptPanel items={transcript} />

          <StreamingTranscript
            isStreaming={isStreaming}
            streamingResponse={streamingResponse}
            onComplete={(fullResponse, judge) => {
              // This is handled in the streaming callback above
            }}
          />
        </div>

        <aside className="space-y-6">
          <div className="grid gap-6">
            <ScoreCard title="Total Score" value={score.total} max={90} />
            <ScoreCard title="Clarity" value={score.clarity} max={20} />
            <ScoreCard title="Structure" value={score.structure} max={20} />
            <ScoreCard title="Precedent" value={score.precedent} max={25} />
            <ScoreCard title="Presence" value={score.presence} max={25} />
          </div>

          <Timer seconds={timerSeconds} />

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
            </div>
          </Card>
        </aside>
      </div>
    </main>
  );
}
