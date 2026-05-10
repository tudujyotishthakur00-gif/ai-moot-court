'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CircleDot, Mic, StopCircle, Volume2, VolumeX } from 'lucide-react';
import { getMootDetails } from '@lib/moots/getMootDetails';
import { useVoiceInput } from '@hooks/useVoiceInput';
import { LitigationStage } from '@lib/litigation';
import { PermissionResolver, LitigationRole, ProceduralAction } from '@lib/quantum-rbac';
import { QuantumCourtFile } from '@lib/court-file';
import { CourtFileVisualizer } from '@components/court-file';
import { useMootStore } from '@store/useMootStore';
import { useTimer } from '@hooks/useTimer';
import { useStreamingJudge } from '@hooks/useStreamingJudge';
import { useJudgeVoice } from '@hooks/useJudgeVoice';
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
import { ArgumentEvaluationDisplay } from '@components/courtroom/ArgumentEvaluationDisplay';
import { JudicialFeedbackDashboard } from '@components/courtroom/JudicialFeedbackDashboard';
import type { ArgumentEvaluationMetrics } from '../../../lib/argument-evaluation/types';
import type { JudicialBehavior } from '../../../lib/judicial-personality/types';
import type { SavedHearing } from '@lib/auth';
import type { JudicialObservation } from '../../../types';

export default function CourtroomPage() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id ?? '';
  const router = useRouter();
  const [input, setInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [argumentSeconds, setArgumentSeconds] = useState(0);
  const { toast } = useToast();
  // Replay State (Phase 4D)
  const [isReplay, setIsReplay] = useState(false); // Is this a replay session?
  const [replayData, setReplayData] = useState<SavedHearing | null>(null); // Data for the replay
  const [isReplayPaused, setIsReplayPaused] = useState(true); // Is the replay paused?
  const [replayIndex, setReplayIndex] = useState(0); // Current event index in the replay
  const sessionSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null); // For debouncing session save

  // Session handling: require authentication to access this page.
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      // Redirect to login page if not authenticated.
      router.push('/login');
    },
  });

  // Zustand store
  const selectedSide = useMootStore((state) => state.selectedSide);
  const selectedMootId = useMootStore((state) => state.selectedMootId);
  const setSelectedMoot = useMootStore((state) => state.setSelectedMoot);
  const setSelectedSide = useMootStore((state) => state.setSelectedSide);
  const transcript = useMootStore((state) => state.transcript);
  const setTranscript = useMootStore((state) => state.setTranscript);
  const addTranscriptEntry = useMootStore((state) => state.addTranscriptEntry);
  const timerSeconds = useMootStore((state) => state.timerSeconds);
  const setTimerSeconds = useMootStore((state) => state.setTimerSeconds);
  const score = useMootStore((state) => state.score);
  const setScore = useMootStore((state) => state.setScore);
  const currentJudgeId = useMootStore((state) => state.currentJudgeId);
  const setCurrentJudgeId = useMootStore((state) => state.setCurrentJudgeId);
  const rollingSummary = useMootStore((state) => state.rollingSummary);
  const setRollingSummary = useMootStore((state) => state.setRollingSummary);
  const concessions = useMootStore((state) => state.concessions);
  const addConcessions = useMootStore((state) => state.addConcessions);
  const contradictions = useMootStore((state) => state.contradictions);
  const addContradictions = useMootStore((state) => state.addContradictions);
  const voiceEnabled = useMootStore((state) => state.voiceEnabled);
  const setVoiceEnabled = useMootStore((state) => state.setVoiceEnabled);
  const argumentEvaluation = useMootStore((state) => state.currentArgumentEvaluation);
  const setArgumentEvaluation = useMootStore((state) => state.setArgumentEvaluation);
  const judicialBehavior = useMootStore((state) => state.currentJudicialBehavior);
  const setJudicialBehavior = useMootStore((state) => state.setJudicialBehavior);
  const addPastSession = useMootStore((state) => state.addPastSession);
  const resetCurrentSession = useMootStore((state) => state.resetCurrentSession);

  const [isMounted, setIsMounted] = useState(false);
  const initializationRef = useRef(false);
  const profileInitializedRef = useRef(false);

  // Judge voice hook
  const judgeVoice = useJudgeVoice();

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
          rollingSummary,
          concessions,
          contradictions,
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
    useMootStore.persist.rehydrate();
    useMootStore.getState().setHydrated(true);
    setIsMounted(true);
  }, []);

  // Session Recovery & Initialization Logic
  useEffect(() => {
    if (!isMounted || initializationRef.current || status !== 'authenticated' || !moot) return;

    // --- Phase 4E: Active Session Recovery ---
    const activeHearing = session?.user.profile?.activeHearing;
    if (activeHearing && activeHearing.mootId === id) {
      initializationRef.current = true;
      resetCurrentSession();
      setSelectedMoot(activeHearing.mootId);
      setSelectedSide(activeHearing.selectedSide);
      setTranscript(activeHearing.transcript);
      setScore(activeHearing.finalScore);
      setTimerSeconds(activeHearing.timerSeconds);
      const lastJudgeEntry = [...activeHearing.transcript].reverse().find(t => t.speaker === 'Judge' && t.judgeId);
      if (lastJudgeEntry?.judgeId) {
        setCurrentJudgeId(lastJudgeEntry.judgeId);
      }
      toast.info('Active session restored.');
      return;
    }

    // --- Phase 4D: Replay Loading Logic ---
    const searchParams = new URLSearchParams(window.location.search);
    const replayId = searchParams.get('replay');
    if (replayId) {
      initializationRef.current = true;
      // The replay logic inside the original useEffect will handle this
    } else if (!activeHearing) {
      // --- New Session Initialization ---
      initializationRef.current = true;
      resetCurrentSession();
      if (selectedMootId !== id) setSelectedMoot(id);
      if (!score.total) setScore(getInitialScore());
      if (!selectedSide) {
        router.push(`/moots/${id}`);
      } else {
        toast.info('Courtroom is live. Prepare your argument for the bench.');
      }
      if (!currentJudgeId) setCurrentJudgeId('CHIEF_JUSTICE');
    }
  }, [isMounted, status, session, id, moot, resetCurrentSession, router, score.total, selectedMootId, selectedSide, setScore, setSelectedMoot, setSelectedSide, setTranscript, setTimerSeconds, toast, currentJudgeId, setCurrentJudgeId]);

  // --- Phase 4E: Cloud Session Persistence ---
  useEffect(() => {
    if (isMounted && !isReplay && transcript.length > 0 && status === 'authenticated') {
      if (sessionSaveTimeoutRef.current) {
        clearTimeout(sessionSaveTimeoutRef.current);
      }

      sessionSaveTimeoutRef.current = setTimeout(() => {
        if (!moot) return;
        const hearingState = {
          mootId: id,
          mootTitle: moot.title,
          selectedSide,
          transcript,
          finalScore: score,
          timerSeconds,
        };
        fetch('/api/user/session/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(hearingState),
        }).catch(err => console.error("Failed to auto-save session:", err));
      }, 2500);
    }

    return () => {
      if (sessionSaveTimeoutRef.current) {
        clearTimeout(sessionSaveTimeoutRef.current);
      }
    };
  }, [transcript, score, timerSeconds, isMounted, isReplay, status, id, moot, selectedSide]);

  // Replay Timeline Engine (Phase 4D)
  useEffect(() => {
    if (!isReplay || !replayData || isReplayPaused || replayIndex >= replayData.transcript.length) {
      if (isReplay && replayData && replayIndex >= replayData.transcript.length) {
        setIsReplayPaused(true);
        toast.success('Hearing replay finished.');
      }
      return;
    }

    const replayTimeout = setTimeout(() => {
      const nextEntry = replayData.transcript[replayIndex];
      addTranscriptEntry(nextEntry);

      // Interpolate score based on student arguments
      const studentArgsInReplay = replayData.transcript.filter(t => t.speaker === 'Student');
      const studentArgIndex = studentArgsInReplay.findIndex(t => t.timestamp === nextEntry.timestamp && t.message === nextEntry.message);

      if (nextEntry.speaker === 'Student' && studentArgsInReplay.length > 0 && studentArgIndex !== -1) {
        const finalScore = replayData.finalScore;
        const initialScore = getInitialScore();
        const numStudentArgs = studentArgsInReplay.length;
        const currentStep = studentArgIndex + 1;

        const calculateInterpolatedValue = (start: number, end: number, steps: number, step: number) => {
          return start + ((end - start) / steps) * step;
        };

        setScore({
          total: calculateInterpolatedValue(initialScore.total, finalScore.total, numStudentArgs, currentStep),
          clarity: calculateInterpolatedValue(initialScore.clarity, finalScore.clarity, numStudentArgs, currentStep),
          structure: calculateInterpolatedValue(initialScore.structure, finalScore.structure, numStudentArgs, currentStep),
          precedent: calculateInterpolatedValue(initialScore.precedent, finalScore.precedent, numStudentArgs, currentStep),
          presence: calculateInterpolatedValue(initialScore.presence, finalScore.presence, numStudentArgs, currentStep),
        });
      }

      // Interpolate timer
      const totalTime = replayData.timerSeconds;
      const timePerEntry = totalTime > 0 ? totalTime / replayData.transcript.length : 0;
      setTimerSeconds(timePerEntry * (replayIndex + 1));

      // Set current judge for context
      if (nextEntry.judgeId) {
        setCurrentJudgeId(nextEntry.judgeId);
      }

      setReplayIndex(prev => prev + 1);
    }, 1500); // 1.5 second delay between events

    return () => clearTimeout(replayTimeout);
  }, [isReplay, replayData, isReplayPaused, replayIndex, addTranscriptEntry, setScore, setTimerSeconds, setCurrentJudgeId, toast]);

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

  // Render a loading state while the session is being verified.
  if (!isMounted) {
    return (
      <div className="py-24 text-center text-white">
        <p className="text-xl font-semibold">Verifying Session & Loading Courtroom...</p>
      </div>
    );
  }

  const canPresentArgument = useMemo(
    () => permissionResolver.check(userRole, ProceduralAction.PRESENT_ARGUMENT),
    [permissionResolver, userRole]
  );

  /**
   * Handle form submission and start streaming
   */
  const handleVoiceResult = useCallback((transcript: string, isFinal: boolean) => {
    if (!isFinal || !transcript.trim()) return;

    setInput((previous) => `${previous.trim()}${previous.trim() ? ' ' : ''}${transcript.trim()}`);
  }, []);

  const { isSupported, isListening, interimTranscript, error: voiceInputError, startListening, stopListening } = useVoiceInput(handleVoiceResult);

  useEffect(() => {
    if (streaming.isActive && isListening) {
      stopListening();
    }
  }, [streaming.isActive, isListening, stopListening]);

  const handleSubmit = async () => {
    if (!input.trim() || !moot || !selectedSide) return;
    if (isListening) {
      stopListening();
    }

    setIsSubmitting(true);
    const studentArgument = input.trim();
    setArgumentSeconds(0); // Reset argument timer on submit

    try {
      // Add student entry to transcript
      const studentEntry = createStudentEntry(studentArgument);
      addTranscriptEntry(studentEntry);
      setInput('');

      // --- AI Opposing Counsel Strategy Engine (Phase 3D-E) ---
      // Determine adaptive litigation style based on the user's current performance
      const isUserStruggling = score.total < 40 && transcript.length > 3; // More arguments needed to determine struggle
      const isUserDominating = score.total > 70 && transcript.length > 3; // More arguments needed to determine dominance
      
      const counselStyle = isUserStruggling ? 'Aggressive' : (isUserDominating ? 'Restrained' : 'Tactical');
      const opposingCounsel = selectedSide === 'Petitioner' ? 'Respondent Counsel' : 'Petitioner Counsel';
      
      // Strategy parameters based on adaptive style
      const strategy = {
        objectionChance: counselStyle === 'Aggressive' ? 0.35 : (counselStyle === 'Restrained' ? 0.10 : 0.20),
        diversionChance: counselStyle === 'Aggressive' ? 0.20 : 0.05,
        concessionChance: counselStyle === 'Restrained' ? 0.15 : 0.02,
        tacticalFocus: counselStyle === 'Tactical' ? 0.7 : 0.3, // Prioritize constitutional/precedent attacks
      };

      const randAction = Math.random();
      // Selective Concession Behavior
      if (randAction < strategy.concessionChance && transcript.length > 4) {
        // Selective Concession Behavior
        addTranscriptEntry({
          speaker: opposingCounsel,
          message: 'While we contest the broader legal claims, we strategically concede the minor factual timeline presented to focus this court on the core constitutional issue.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
        await new Promise(resolve => setTimeout(resolve, 1200));
      } else if (randAction < strategy.concessionChance + strategy.diversionChance && transcript.length > 2) {
        // Procedural Diversion Tactics
        addTranscriptEntry({
          speaker: opposingCounsel,
          message: 'Before addressing the merits, we raise a preliminary objection regarding the maintainability of this specific argument under the current procedural framework.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
        await new Promise(resolve => setTimeout(resolve, 1200));
      } else if (randAction < strategy.concessionChance + strategy.diversionChance + strategy.objectionChance && transcript.length > 1) {
        // Aggressive vs Tactical Objections
        const isTactical = Math.random() < strategy.tacticalFocus;
        
        const standardObjections = [
          { type: 'Relevance', msg: 'That proposition was never pleaded and is entirely irrelevant.' },
          { type: 'Jurisdiction', msg: 'This court lacks jurisdiction over the subject matter counsel is introducing.' },
          { type: 'Evidentiary', msg: 'The evidence cited does not support the proposition advanced.' }
        ];
        
        const tacticalObjections = [
          { type: 'Constitutional', msg: 'Counsel is severely misapplying the constitutional standard of proportionality.' },
          { type: 'Precedent', msg: 'The precedent cited by counsel is entirely distinguishable on its material facts.' },
          { type: 'Doctrine', msg: 'That argument conflates two distinct doctrines of constitutional law.' }
        ];

        const choices = isTactical ? tacticalObjections : standardObjections;
        const selectedAttack = choices[Math.floor(Math.random() * choices.length)];

        addTranscriptEntry({
          speaker: opposingCounsel,
          message: selectedAttack.msg,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
        await new Promise(resolve => setTimeout(resolve, 1200));
      }
      // --- End AI Opposing Counsel Strategy Engine ---

      // --- Refined Feedback Workflow ---
      // 1. Evaluate the argument first.
      const evalResponse = await fetch('/api/argument/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ argumentText: studentArgument }),
      });
      const metrics: ArgumentEvaluationMetrics | null = evalResponse.ok ? await evalResponse.json() : null;
      setArgumentEvaluation(metrics);

      // Rotate to next judge
      const nextJudgeId = rotateJudge(currentJudgeId as JudgeSideType | null);
      const nextJudgeName = getJudgeNameFromId(nextJudgeId);
      setCurrentJudgeId(nextJudgeId);

      // 2. Get the judge's reaction based on the evaluation metrics.
      const observeResponse = await fetch('/api/judge/observe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalityType: nextJudgeId,
          interactionState: {
            litigationStage: 'ARGUMENTS',
            argumentMetrics: metrics, // Pass detailed metrics
            timeElapsedSeconds: timerSeconds,
            proceduralEntropy: 0.5, // This could be dynamic in the future
          },
        }),
      });
      if (observeResponse.ok) {
        const observation: JudicialObservation = await observeResponse.json();
        setJudicialBehavior(observation.behavioralState);
      }
      // --- End of Feedback Workflow ---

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

      // Voice playback
      if (voiceEnabled && currentJudgeId) {
        judgeVoice.speak(fullResponse, currentJudgeId);
      }

      // Fire and forget memory analysis
      if (moot && selectedSide) {
        const recentTranscript = transcript.slice(-4).concat(judgeEntry);
        fetch('/api/memory/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentSummary: rollingSummary,
            recentTranscript,
            mootTitle: moot.title,
            selectedSide,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.newSummary) setRollingSummary(data.newSummary);
            if (data.detectedConcessions?.length > 0) addConcessions(data.detectedConcessions);
            if (data.detectedContradictions?.length > 0) addContradictions(data.detectedContradictions);
          })
          .catch((err) => console.error('Background memory analysis failed:', err));
      }
    },
    [addTranscriptEntry, currentJudgeId, score, setScore, toast, transcript, moot, selectedSide, rollingSummary, setRollingSummary, addConcessions, addContradictions, judgeVoice.speak, voiceEnabled]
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

  const handleResetReplay = () => {
    setIsReplayPaused(true);
    setReplayIndex(0);
    resetCurrentSession();
    setScore(getInitialScore());
    setTimerSeconds(0);
    toast.info('Replay has been reset.');
  };

  const handleExit = async () => {    
    if (moot) {
      if (!isReplay) {
        // Save to analytics (summary)
        if (judicialBehavior || argumentEvaluation) {
          addPastSession({
            id: `session-${Date.now()}`,
            caseTitle: moot.title,
            date: new Date().toISOString(),
            behavior: judicialBehavior || { proceduralFocus: 0.5, constitutionalFocus: 0.5, evidentiaryFocus: 0.5, commercialFocus: 0.5, patience: 0.5, skepticism: 0.5, delaySensitivity: 0.5, interventionRate: 0.5, ideologicalAlignment: 0, refereeTendency: 0.5 },
            metrics: argumentEvaluation || { clarity: 0, structuralCoherence: 0, precedentEntanglement: 0, constitutionalDepth: 0, emotionalTone: 0, respectfulLanguage: 0, conciseness: 0 },
          });
          toast.success('Session summary saved to Analytics.');
        }

        // Save full hearing for replay
        if (transcript.length > 0) {
          const hearingData = {
            mootId: moot.id,
            mootTitle: moot.title,
            selectedSide,
            transcript,
            finalScore: score,
            timerSeconds,
            judicialBehavior: judicialBehavior || undefined,
            argumentEvaluation: argumentEvaluation || undefined,
          };
          try {
            await fetch('/api/hearings/save', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(hearingData),
            });
            toast.success('Hearing saved for future replay.');
          } catch (error) {
            console.error('Failed to save hearing:', error);
            toast.error('Could not save hearing for replay.');
          }
        }
      }

      // Update user profile on exit (Phase 4B)
      if (session?.user.profile && !isReplay) {
        const stats = session.user.profile.advocacyStatistics;
        const newTotalSessions = (stats.totalSessions || 0) + 1;
        const newAverageScore = (((stats.averageScore || 0) * (stats.totalSessions || 0)) + score.total) / newTotalSessions;

        const updatedProfile = {
          preferredCourtroomSettings: { voiceEnabled },
          constitutionalInterests: [...new Set([...session.user.profile.constitutionalInterests, ...moot.articles])],
          advocacyStatistics: {
            ...stats,
            totalSessions: newTotalSessions,
            totalArguments: (stats.totalArguments || 0) + transcript.filter(t => t.speaker === 'Student').length,
            averageScore: parseFloat(newAverageScore.toFixed(2)),
          },
        };

        try {
          await fetch('/api/user/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedProfile),
          });
        } catch (error) { console.error('Failed to update profile:', error); }
      }
    }

    // --- Phase 4E: Clear Active Session ---
    if (!isReplay) {
      try {
        await fetch('/api/user/session/clear', { method: 'POST' });
      } catch (error) {
        console.error('Failed to clear active session:', error);
      }
    }

    resetCurrentSession();
    router.push('/analytics');
  };

  return (
    <main className="grid gap-10 py-8 text-white">
       <TopNavbar
        title={isReplay ? `${moot.title} (Replay)` : moot.title}
        subtitle={isReplay && replayData ? `Hearing from ${new Date(replayData.date).toLocaleDateString()}` : `${selectedSide} side active • ${moot.articles.join(', ')}`}
        action={
          <div className="flex items-center gap-3">
            {isReplay ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono text-white/80">
                  {replayIndex} / {replayData?.transcript.length ?? 0}
                </span>
                <Button
                  size="sm"
                  onClick={() => setIsReplayPaused(p => !p)}
                  disabled={replayIndex >= (replayData?.transcript.length ?? 0)}
                >
                  {isReplayPaused ? 'Play' : 'Pause'}
                </Button>
                <Button size="sm" onClick={handleResetReplay} variant="secondary">
                  Reset
                </Button>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (voiceEnabled && judgeVoice.isSpeaking) judgeVoice.stop();
                  setVoiceEnabled(!voiceEnabled);
                }}
                className="p-2 rounded-full border border-white/10 bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition"
                title={voiceEnabled ? 'Disable Judge Voice' : 'Enable Judge Voice'}
              >
                {voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </button>
            )}
            <Button variant="secondary" onClick={handleExit}>
              Exit
            </Button>
          </div>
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
                  disabled={streaming.isActive || isReplay}
                  rows={5}
                  className="w-full resize-none rounded-3xl border border-white/10 bg-black/40 p-4 text-sm text-white outline-none transition focus:border-court-gold/70 focus:ring-2 focus:ring-court-gold/20 disabled:opacity-50"
                  placeholder="Compose a concise argument for the bench..."
                />

                {/* Controls */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Button
                      onClick={handleSubmit}
                      disabled={isSubmitting || !input.trim() || streaming.isActive || !canPresentArgument.isAllowed || isReplay}
                      style={{ opacity: canPresentArgument.isAllowed ? 1 : 0.5, transition: 'opacity 300ms' }}
                      title={!canPresentArgument.isAllowed ? 'Permission to present arguments is not available at this stage.' : 'Submit your argument'}
                    >
                      {isSubmitting ? 'Presenting...' : 'Submit Argument'}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={isListening ? stopListening : startListening}
                      disabled={!isSupported || streaming.isActive || isSubmitting || isReplay}
                      className="min-w-[12rem]"
                      title={!isSupported ? 'Voice input is not available in this browser.' : isListening ? 'Stop live speech capture' : 'Start voice input for your argument'}
                    >
                      {isListening ? <StopCircle className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
                      {isListening ? 'Stop Voice Capture' : 'Use Voice Input'}
                    </Button>
                  </div>

                  <div className="flex items-center gap-3">
                    {!streaming.isActive && (
                      <Timer
                        seconds={argumentSeconds}
                        label="Argument Time"
                        warningThreshold={120}
                        size="sm"
                      />
                    )}
                    <div className="flex flex-col gap-1 text-sm text-white/70">
                      <div className="flex items-center gap-2">
                        <ArrowRight className="h-4 w-4" />
                        <span>{streaming.isActive ? 'Judge responding...' : 'Judges will rotate.'}</span>
                      </div>
                      <p className="text-xs text-white/60">
                        {isSupported
                          ? isListening
                            ? 'Listening... speak clearly into your microphone.'
                            : 'Tap voice input to dictate your next submission.'
                          : 'Voice input unavailable in this browser.'}
                      </p>
                    </div>
                  </div>
                </div>
                {(interimTranscript || voiceInputError) && (
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-3 text-sm text-white/80">
                    {voiceInputError ? (
                      <p className="text-orange-300">{voiceInputError}</p>
                    ) : (
                      <p>
                        <strong>Live transcription:</strong> {interimTranscript || 'Waiting for speech...'}
                      </p>
                    )}
                  </div>
                )}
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

            {/* Realtime Feedback Dashboards */}
            <ArgumentEvaluationDisplay metrics={argumentEvaluation} />
            <JudicialFeedbackDashboard behavior={judicialBehavior} />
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

              {/* Memory Stats */}
              <AnimatePresence>
                {(rollingSummary || concessions.length > 0 || contradictions.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-4 border-t border-white/10 pt-4"
                  >
                    {concessions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <p className="text-xs uppercase tracking-wider text-orange-400/80 mb-1">Detected Concessions</p>
                        <ul className="list-disc pl-4 text-xs text-orange-200/80 space-y-1">
                          {concessions.map((c, i) => <li key={i}>{c}</li>)}
                        </ul>
                      </motion.div>
                    )}
                    {contradictions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <p className="text-xs uppercase tracking-wider text-red-400/80 mb-1">Detected Contradictions</p>
                        <ul className="list-disc pl-4 text-xs text-red-200/80 space-y-1">
                          {contradictions.map((c, i) => <li key={i}>{c}</li>)}
                        </ul>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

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
