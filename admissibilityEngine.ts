import type { Exhibit } from './evidenceTypes';
import {
  type Objection,
  type AdmissibilityRuling,
  type JudicialPersonality,
  ObjectionType,
} from './admissibilityTypes';

// Helper to generate a base score based on judge's strictness
function getBaseScore(personality: JudicialPersonality): number {
  switch (personality.strictness) {
    case 'strict':
      return 0.7; // More likely to agree with objection
    case 'moderate':
      return 0.5;
    case 'lenient':
      return 0.3; // Less likely to agree with objection
    default:
      return 0.5;
  }
}

// Helper to generate reasoning text based on judge's style
function formatExplanation(baseText: string, ruling: 'ADMITTED' | 'REJECTED', personality: JudicialPersonality): string {
  const rulingText = ruling === 'ADMITTED' ? 'The objection is overruled.' : 'The objection is sustained.';
  switch (personality.style) {
    case 'formal':
      return `Upon due consideration of the arguments presented, the Court finds as follows. ${baseText} Accordingly, ${rulingText}`;
    case 'inquisitorial':
      return `Let's examine the core issue here. ${baseText} It seems clear that the correct course of action is to rule on this objection. ${rulingText}`;
    case 'pragmatic':
      return `For the sake of moving these proceedings forward, the Court will address the objection directly. ${baseText} Therefore, ${rulingText}`;
    default:
      return `${baseText} ${rulingText}`;
  }
}

/**
 * Analyzes objections to evidence and generates judicial rulings.
 * This engine simulates a judge's reasoning process based on legal principles
 * and judicial personality.
 */
export class AdmissibilityEngine {
  /**
   * Evaluates an objection against an exhibit and produces a ruling.
   * @param objection The objection being raised.
   * @param exhibit The exhibit being objected to.
   * @param personality The personality traits of the presiding judge.
   * @returns A structured AdmissibilityRuling object.
   */
  public evaluateObjection(
    objection: Objection,
    exhibit: Exhibit,
    personality: JudicialPersonality,
  ): AdmissibilityRuling {
    let explanation = '';
    let confidenceScore = getBaseScore(personality);
    let ruling: 'ADMITTED' | 'REJECTED' = 'ADMITTED'; // Default to admitting

    switch (objection.objectionType) {
      case ObjectionType.RELEVANCE:
        // Simple simulation: check if exhibit description is generic. A real implementation would use NLP.
        const isRelevant = exhibit.description.length > 20 && !exhibit.description.toLowerCase().includes('generic');
        if (isRelevant) {
          explanation = `The exhibit appears to have a direct bearing on the matters in controversy. Its probative value is not substantially outweighed by the danger of unfair prejudice.`;
          ruling = 'ADMITTED';
          confidenceScore = 1.0 - confidenceScore; // Invert score if we disagree with objection
        } else {
          explanation = `The evidence does not appear to make any fact of consequence more or less probable. It risks confusing the issues and wasting the court's time.`;
          ruling = 'REJECTED';
        }
        break;

      case ObjectionType.AUTHENTICITY:
        const needsAuth = ['PHYSICAL', 'DIGITAL'].includes(exhibit.category);
        if (needsAuth && !exhibit.judicialNotes.some(n => n.includes('Chain of custody established'))) {
          explanation = `A proper chain of custody or other foundational evidence for the authenticity of this exhibit has not been established.`;
          ruling = 'REJECTED';
        } else {
          explanation = `The record indicates that a proper foundation for the authenticity of this exhibit has been laid, or its nature does not raise significant authenticity concerns.`;
          ruling = 'ADMITTED';
          confidenceScore = 1.0 - confidenceScore;
        }
        break;

      case ObjectionType.HEARSAY:
        const isTestimonial = exhibit.category === 'TESTIMONIAL';
        if (isTestimonial && !exhibit.description.toLowerCase().includes('dying declaration')) {
          explanation = `The exhibit constitutes an out-of-court statement offered to prove the truth of the matter asserted, and no applicable exception to the hearsay rule has been demonstrated.`;
          ruling = 'REJECTED';
        } else {
          explanation = `The statement either does not meet the definition of hearsay or falls under a recognized exception.`;
          ruling = 'ADMITTED';
          confidenceScore = 1.0 - confidenceScore;
        }
        break;

      case ObjectionType.PROCEDURAL_DEFECT:
        const isLate = exhibit.filingStage === 'ARGUMENTS';
        if (isLate) {
          explanation = `This exhibit was filed at the '${exhibit.filingStage}' stage, which is procedurally improper without leave of the court.`;
          ruling = 'REJECTED';
        } else {
          explanation = `The Court finds no procedural defect in the filing of this exhibit that would warrant its rejection at this stage.`;
          ruling = 'ADMITTED';
          confidenceScore = 1.0 - confidenceScore;
        }
        break;

      case ObjectionType.DUPLICATION:
        const isCopy = exhibit.description.toLowerCase().includes('copy of');
        if (isCopy && exhibit.category === 'DOCUMENTARY') {
          explanation = `The Best Evidence Rule requires the original document to be produced. As this is a copy and the absence of the original has not been accounted for, it cannot be admitted.`;
          ruling = 'REJECTED';
        } else {
          explanation = `The exhibit is either an original or falls under an exception to the Best Evidence Rule.`;
          ruling = 'ADMITTED';
          confidenceScore = 1.0 - confidenceScore;
        }
        break;
    }

    return {
      exhibitId: exhibit.exhibitId,
      ruling,
      explanation: formatExplanation(explanation, ruling, personality),
      confidenceScore: parseFloat(Math.min(0.95, Math.max(0.1, confidenceScore)).toFixed(2)),
    };
  }
}