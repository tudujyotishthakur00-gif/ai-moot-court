/**
 * @file Defines the Behavioral Probability Matrix for all judicial personalities.
 */

import { JudicialBehavior, JudicialPersonalityType } from './types';

/**
 * Defines the baseline behavioral profile for each judicial personality.
 * This is the "classical" state of each judge.
 */
export const BEHAVIORAL_PROBABILITY_MATRIX: Record<JudicialPersonalityType, JudicialBehavior> = {
  [JudicialPersonalityType.STRICT_PROCEDURAL]: {
    proceduralFocus: 0.8,
    constitutionalFocus: 0.2,
    evidentiaryFocus: 0.3,
    patience: 0.5,
    skepticism: 0.7,
  },
  [JudicialPersonalityType.CONSTITUTIONAL_LIBERAL]: {
    proceduralFocus: 0.3,
    constitutionalFocus: 0.9,
    evidentiaryFocus: 0.4,
    patience: 0.7,
    skepticism: 0.5,
  },
  [JudicialPersonalityType.EVIDENCE_FOCUSED]: {
    proceduralFocus: 0.4,
    constitutionalFocus: 0.3,
    evidentiaryFocus: 0.9,
    patience: 0.6,
    skepticism: 0.8,
  },
  [JudicialPersonalityType.TECHNICAL_COMMERCIAL]: {
    proceduralFocus: 0.6,
    constitutionalFocus: 0.1,
    evidentiaryFocus: 0.7,
    patience: 0.4,
    skepticism: 0.6,
  },
  [JudicialPersonalityType.DELAY_INTOLERANT]: {
    proceduralFocus: 0.7,
    constitutionalFocus: 0.4,
    evidentiaryFocus: 0.5,
    patience: 0.2,
    skepticism: 0.6,
  },
};