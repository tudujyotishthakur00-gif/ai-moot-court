import type { ArgumentEvaluationMetrics } from '../advocate-evaluation/types';

/**
 * A summary of the advocate's speaking patterns over several turns.
 */
export interface AdvocateSpeakingPattern {
  avgSentenceLength: number;
  clarityTrend: 'improving' | 'declining' | 'stable';
  precedentUsage: 'consistent' | 'inconsistent' | 'none';
  emotionalToneLevel: number; // 0 (neutral) to 1 (highly emotional)
}

/**
 * Represents the advocate's evolving psychological and performance state during a hearing.
 */
export interface AdvocateState {
  confidence: number; // 0 (shaken) to 1 (masterful)
  fatigue: number; // 0 (fresh) to 1 (exhausted)
  pressure: number; // 0 (calm) to 1 (under heavy fire)
  momentum: number; // -1 (negative) to 1 (positive)
  speakingPattern: AdvocateSpeakingPattern;
  history: ArgumentEvaluationMetrics[]; // Keep track of last few evaluations
}