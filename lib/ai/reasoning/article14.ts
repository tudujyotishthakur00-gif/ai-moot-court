import { ConstitutionalIssue, Article14Analysis, JudicialReasoningBlock } from './types';

export function analyzeEqualityImpact(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Equality Impact',
    observation: 'The bench should assess whether the challenged measure treats similarly situated persons differently without a constitutionally valid reason.',
    detail: `This assessment examines whether the policy produces hostile discrimination or unequal burden distribution. The court must ask whether the state has adopted a facially neutral measure that still operates discriminatorily in practice.`,
    questions: [
      `Are similarly situated individuals subject to different treatment under the challenged scheme?`,
      `Does the measure impose unequal burdens on a protected or identifiable class?`,
      `Is there evidence that the classification operates in practice as discriminatory rather than neutral?`,
    ],
  };
}

export function analyzeReasonableClassification(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Reasonable Classification',
    observation: 'A valid Article 14 analysis must determine whether the challenged measure relies on a reasonable classification rather than arbitrary distinctions.',
    detail: `The bench should test whether the state has identified a coherent class and whether the distinction between classes is sensible in achieving the state’s objective. Vague classifications should be rejected as constitutionally unlawful.`,
    questions: [
      `Has the state defined a class with sufficient clarity and coherent boundaries?`,
      `Does the classification serve the objective it purports to advance?`,
      `Does the measure distinguish between groups in a way that tracks relevant differences?`,
    ],
  };
}

export function analyzeIntelligibleDifferentia(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Intelligible Differentia',
    observation: 'The court must determine whether the classification is based on an intelligible differentia that distinguishes the selected class from others. ',
    detail: `Intelligible differentia prevents arbitrary class creation. The bench should examine whether the distinguishing feature is logically connected to the state interest and whether it is sufficiently precise.`,
    questions: [
      `What is the distinguishing feature that separates the class from others?`,
      `Is that differentia intelligible and legally cognizable?`,
      `Does the feature bear a rational connection to the asserted state objective?`,
    ],
  };
}

export function analyzeRationalRelation(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Rational Relation',
    observation: 'The measure must have a rational relation between the identified class and the purpose of the legislation.',
    detail: `The bench should reject classifications that lack a meaningful nexus to the objective and accept only those that are reasonably adapted to achieving the state’s aim.`,
    questions: [
      `Does the classification have a rational relation to the legislative objective?`,
      `Could the same objective be achieved without distinguishing between the selected groups?`,
      `Is the classification tailored to address the specific harm or concern identified by the state?`,
    ],
  };
}

export function analyzeManifestArbitrariness(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Manifest Arbitrariness',
    observation: 'The bench must examine whether the state action is manifestly arbitrary in a way that undermines constitutional equality.',
    detail: `Manifest arbitrariness occurs when the state acts in a capricious or unreasonable manner that cannot be justified by the material facts. This step protects against arbitrary executive or legislative decision-making.`,
    questions: [
      `Is the challenged measure so irrational or capricious that it cannot be explained by any plausible state interest?`,
      `Does the state’s justification rest on arbitrary or inconsistent criteria?`,
      `Does the scheme produce outcomes that are manifestly disproportionate to its aim?`,
    ],
  };
}

export function analyzeDiscriminatoryEffect(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Discriminatory Effect',
    observation: 'The court should analyze whether the practical effect of the measure discriminates against a class or group even if the text appears neutral.',
    detail: `Discriminatory effect focuses on the real-world consequences of the law. The bench should determine whether the burden falls disproportionately on a particular class and whether that effect is constitutionally acceptable.`,
    questions: [
      `Does the measure impose a heavier burden on one group compared to another?`,
      `Is any disparate impact justified by a genuine and important state objective?`,
      `Could the state accomplish its aim without producing unequal treatment?`,
    ],
  };
}

export function buildArticle14Analysis(issue: ConstitutionalIssue): Article14Analysis {
  return {
    equalityImpact: analyzeEqualityImpact(issue),
    reasonableClassification: analyzeReasonableClassification(issue),
    intelligibleDifferentia: analyzeIntelligibleDifferentia(issue),
    rationalRelation: analyzeRationalRelation(issue),
    manifestArbitrariness: analyzeManifestArbitrariness(issue),
    discriminatoryEffect: analyzeDiscriminatoryEffect(issue),
    conclusion: 'Article 14 analysis must expose any defective classification, arbitrary treatment, or discriminatory effect, even when the state invokes a legitimate objective.',
  };
}
