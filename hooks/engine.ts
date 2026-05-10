import { ArgumentEvaluator } from '../advocate-evaluation/engine';
import type { ArgumentEvaluationMetrics } from '../advocate-evaluation/types';
import type { TranscriptEntryWithMetadata } from '../judge/types';
import type { AdvocateState, AdvocateSpeakingPattern } from './types';

const evaluator = new ArgumentEvaluator();
const HISTORY_WINDOW = 3; // Analyze the last 3 student arguments

function calculateTrend(values: number[]): 'improving' | 'declining' | 'stable' {
  if (values.length < 2) return 'stable';
  const first = values[0];
  const last = values[values.length - 1];
  if (last > first + 0.05) return 'improving'; // Use a small threshold
  if (last < first - 0.05) return 'declining';
  return 'stable';
}

const clamp = (val: number, min = 0, max = 1) => Math.max(min, Math.min(max, val));

/**
 * Analyzes the transcript to derive the advocate's current psychological and performance state.
 * This function is stateless and recalculates from the transcript on each call.
 * @param transcript The full hearing transcript.
 * @returns The current AdvocateState.
 */
export function evolveAdvocateState(transcript: TranscriptEntryWithMetadata[]): AdvocateState {
  const studentTurns = transcript.filter(e => e.speaker === 'Student');
  const judgeTurns = transcript.filter(e => e.speaker === 'Judge');

  const recentStudentTurns = studentTurns.slice(-HISTORY_WINDOW);
  const recentMetrics: ArgumentEvaluationMetrics[] = recentStudentTurns.map(turn => evaluator.evaluate(turn.message));

  if (recentMetrics.length === 0) {
    // Default state for the beginning of a hearing
    return {
      confidence: 0.7,
      fatigue: 0,
      pressure: 0.1,
      momentum: 0,
      speakingPattern: {
        avgSentenceLength: 20,
        clarityTrend: 'stable',
        precedentUsage: 'none',
        emotionalToneLevel: 0,
      },
      history: [],
    };
  }

  const latestMetrics = recentMetrics[recentMetrics.length - 1];
  const avgClarity = recentMetrics.reduce((sum, m) => sum + m.clarity, 0) / recentMetrics.length;

  // --- Calculate State Variables ---

  // 1. Confidence: Based on recent performance (clarity, structure, respectfulness).
  const confidence = (latestMetrics.clarity * 0.4) + (latestMetrics.structuralCoherence * 0.3) + (latestMetrics.respectfulLanguage * 0.3);

  // 2. Fatigue: Increases with time and sustained poor performance (low clarity).
  const fatigue = (studentTurns.length / 25) + ((1 - avgClarity) * 0.1 * studentTurns.length / 5);

  // 3. Pressure: Increases with judge interruptions. A high ratio of judge turns to student turns indicates high pressure.
  const pressure = (judgeTurns.length / Math.max(1, studentTurns.length)) - 0.8;

  // 4. Momentum: Based on trend of clarity.
  const clarityTrend = calculateTrend(recentMetrics.map(m => m.clarity));
  let momentum = 0;
  if (clarityTrend === 'improving') momentum = 0.5;
  if (clarityTrend === 'declining') momentum = -0.5;
  
  // 5. Speaking Pattern
  const speakingPattern: AdvocateSpeakingPattern = {
      avgSentenceLength: (recentStudentTurns.map(t => t.message.split(/\s+/).length).reduce((a,b) => a+b, 0)) / Math.max(1, recentStudentTurns.length),
      clarityTrend: clarityTrend,
      precedentUsage: recentMetrics.some(m => m.precedentEntanglement > 0.1) ? 'consistent' : 'none',
      emotionalToneLevel: 1 - latestMetrics.emotionalTone,
  };

  return {
    confidence: clamp(confidence),
    fatigue: clamp(fatigue),
    pressure: clamp(pressure),
    momentum: clamp(momentum, -1, 1),
    speakingPattern,
    history: recentMetrics,
  };
}