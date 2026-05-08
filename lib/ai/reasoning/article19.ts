import { ConstitutionalIssue, Article19Analysis, JudicialReasoningBlock } from './types';

export function analyzeSpeechRestriction(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Speech Restriction',
    observation: 'The bench must evaluate whether the challenged measure restricts freedom of speech or expression and whether that restriction is justified under the Constitution.',
    detail: `This analysis should identify whether the restriction falls within the permissible grounds for limiting speech, and whether the measure is directed at expression rather than merely preventing harm.`,
    questions: [
      `Does the measure directly restrict speech or expression?`,
      `Is the restriction defined with sufficient precision to avoid arbitrary enforcement?`,
      `Does the restriction target a legitimate limitation recognized by Article 19?`,
    ],
  };
}

export function analyzeChillingEffect(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Chilling Effect',
    observation: 'The court should determine whether the measure chills lawful speech or association by creating uncertainty or fear of sanction.',
    detail: `A chilling effect arises when the threat of enforcement discourages constitutionally protected activity. The bench should assess whether the restriction is sufficiently narrow to avoid suppressing legitimate conduct.`,
    questions: [
      `Could the measure deter people from exercising their speech, association, or movement rights?`,
      `Does the policy create uncertainty about what conduct is lawful?`,
      `Would the restriction punish speech that is not reasonably connected to the harm it seeks to prevent?`,
    ],
  };
}

export function analyzePublicOrderJustification(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Public Order Justification',
    observation: 'The bench must examine whether the state relies on a valid public order justification and whether that justification is proportionate to the restriction imposed.',
    detail: `Public order is a recognized ground for restricting Article 19 rights, but it must be invoked with care. The court should require a clear nexus between the threat and the restriction, and reject sweeping preventive measures.`,
    questions: [
      `What specific public order threat does the state identify?`,
      `Is that threat immediate and concrete rather than speculative?`,
      `Does the restriction correspond to the gravity of the threat?`,
    ],
  };
}

export function analyzeLeastRestrictiveMeans(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Least Restrictive Means',
    observation: 'The court should test whether the state has chosen the least restrictive means available to protect public order or other legitimate interests.',
    detail: `A restriction on Article 19 rights is permissible only if it is necessary and no less intrusive alternative is available. The bench should ask whether the same objective could be achieved with narrower regulation.`,
    questions: [
      `Are there less restrictive alternatives that would protect the same interest?`,
      `Does the measure sweep more broadly than necessary?`,
      `Would a more tailored rule preserve core freedoms while still managing the identified risk?`,
    ],
  };
}

export function analyzeFreedomImpact(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Freedom Impact',
    observation: 'The bench should assess the concrete impact of the restriction on freedom of speech, movement, association, and occupation.',
    detail: `This step examines whether the restriction reaches core expressive or associational activity and whether the loss of freedom is disproportionate to the stated purpose.`,
    questions: [
      `Does the restriction affect core speech, free movement, association, or occupational choice?`,
      `Does it suppress dissent, journalistic activity, or peaceful assembly?`,
      `Is the impact on freedom greater than what the state’s objective requires?`,
    ],
  };
}

export function analyzeRestrictionReasonableness(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Restriction Reasonableness',
    observation: 'The court must consider whether the restriction is reasonable in light of Article 19(2)-(6) and whether it respects democratic values.',
    detail: `Reasonableness requires a careful balance between individual freedoms and legitimate restrictions. The bench should reject restrictions that are vague, overbroad, or disproportionate.`,
    questions: [
      `Is the restriction sufficiently specific to allow individuals to conform their conduct?`,
      `Does the restriction avoid penalizing lawful or essential expression?`,
      `Does the measure preserve democratic debate and media freedom while addressing the stated concern?`,
    ],
  };
}

export function buildArticle19Analysis(issue: ConstitutionalIssue): Article19Analysis {
  return {
    speechRestriction: analyzeSpeechRestriction(issue),
    chillingEffect: analyzeChillingEffect(issue),
    publicOrderJustification: analyzePublicOrderJustification(issue),
    leastRestrictiveMeans: analyzeLeastRestrictiveMeans(issue),
    freedomImpact: analyzeFreedomImpact(issue),
    restrictionReasonableness: analyzeRestrictionReasonableness(issue),
    conclusion: 'Article 19 analysis must ensure that any restriction is lawful, reasonable, narrow, and sufficiently justified to avoid undue suppression of constitutional freedoms.',
  };
}
