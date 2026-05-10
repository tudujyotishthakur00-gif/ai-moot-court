import type { JudicialBehavior, JudicialPersonalityType } from './types';

/**
 * The single source of truth for the baseline personalities of each judge type.
 * This matrix defines the inherent, static traits of each judicial archetype.
 */
export const BEHAVIORAL_PROBABILITY_MATRIX: Record<JudicialPersonalityType, JudicialBehavior> = {
  /**
   * A judge focused on rules, procedure, and the letter of the law.
   */
  STRICT_PROCEDURAL: {
    proceduralFocus: 0.8,
    constitutionalFocus: 0.3,
    evidentiaryFocus: 0.5,
    patience: 0.6,
    skepticism: 0.7,
  },
  /**
   * A judge focused on rights, liberties, and the spirit of the constitution.
   */
  CONSTITUTIONAL_LIBERAL: {
    proceduralFocus: 0.2,
    constitutionalFocus: 0.9,
    evidentiaryFocus: 0.4,
    patience: 0.8,
    skepticism: 0.5,
  },
  /**
   * An aggressive, impatient judge focused on efficiency and logical consistency.
   */
  DELAY_INTOLERANT: {
    proceduralFocus: 0.5,
    constitutionalFocus: 0.5,
    evidentiaryFocus: 0.6,
    patience: 0.2,
    skepticism: 0.8,
  },
};