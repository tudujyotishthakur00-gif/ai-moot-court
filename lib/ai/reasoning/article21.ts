import { Article21Analysis, ConstitutionalIssue, JudicialReasoningBlock } from './types';

function assessArticle21Impact(issue: ConstitutionalIssue, label: string, signals: string[]): string {
  const presentSignals = signals.filter((signal) => issue.description.toLowerCase().includes(signal));
  const signalText = presentSignals.length ? `This issue contains indicators such as ${presentSignals.join(', ')}.` : 'The issue implicates Article 21 principles even where signals are indirect.';

  return `The proposed measure engages ${label}. ${signalText}`;
}

export function analyzePrivacyImpact(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Privacy Impact',
    observation: assessArticle21Impact(issue, 'privacy', ['privacy', 'metadata', 'informational self-determination', 'surveillance']),
    detail: `Examine whether the state's action intrudes on personal data, communications, or private spaces in a way that undermines the protective core of Article 21. The bench should distinguish routine regulation from a substantial privacy burden.`,
    questions: [
      `Does the measure permit disclosure, retention, or monitoring of personal information without adequate safeguards?`,
      `Would the restriction chill the ordinary exercise of privacy-sensitive activities?`,
      `Does the state rely on a broad definition of data or metadata that sweeps in unrelated private conduct?`,
    ],
  };
}

export function analyzeDignityImpact(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Dignity Impact',
    observation: assessArticle21Impact(issue, 'dignity', ['dignity', 'autonomy', 'self-respect', 'humiliation']),
    detail: `The bench should consider whether the challenged scheme treats individuals as ends in themselves rather than means to an administrative or security objective. Infringements that demean autonomy or personal worth engage Article 21’s dignity dimension.`,
    questions: [
      `Does the state action reduce an individual’s control over their own body, reputation, or personal information?`,
      `Does the measure impose obligations or conditions that undermine self-respect or personal autonomy?`,
      `Is there a dignity-based interest that the state has failed to recognize or protect?`,
    ],
  };
}

export function analyzeLibertyRestriction(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Liberty Restriction',
    observation: assessArticle21Impact(issue, 'liberty', ['liberty', 'freedom', 'life and personal liberty', 'autonomy']),
    detail: `The bench must evaluate the extent to which the state action restricts the freedom to make basic life choices or to pursue ordinary activities without undue interference. Liberty under Article 21 is not limited to physical confinement.`,
    questions: [
      `Does the restriction interfere with choices that are central to personal autonomy?`,
      `Are ordinary liberties curtailed without meaningful justification?`,
      `Could the same objective be achieved with a lighter touch that preserves individual freedom?`,
    ],
  };
}

export function analyzeProceduralFairness(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Procedural Fairness',
    observation: assessArticle21Impact(issue, 'procedural fairness', ['fair procedure', 'notice', 'hearing', 'judicial review', 'due process']),
    detail: `Article 21 also protects the procedural quality of state action. The bench should verify whether the challenged measure provides meaningful procedures rather than a hollow or formalistic process.`,
    questions: [
      `Does the measure include notice, opportunity to be heard, and access to review?`,
      `Are procedural safeguards designed to prevent arbitrary or disproportionate deprivation of liberty?`,
      `Is there a clear mechanism for contesting the measure in a court or tribunal?`,
    ],
  };
}

export function analyzeInformationalSelfDetermination(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Informational Self-Determination',
    observation: assessArticle21Impact(issue, 'informational self-determination', ['informational self-determination', 'privacy', 'data retention', 'metadata']),
    detail: `The bench should assess whether individuals retain a degree of control over the collection, use, and dissemination of their personal information, which is central to modern Article 21 jurisprudence.`,
    questions: [
      `Does the state action unduly delegate control over personal information to public authorities?`,
      `Are data subjects able to understand and limit how their information is used?`,
      `Does the measure create open-ended retention or sharing that deprives individuals of informational autonomy?`,
    ],
  };
}

export function buildArticle21Analysis(issue: ConstitutionalIssue): Article21Analysis {
  return {
    privacyImpact: analyzePrivacyImpact(issue),
    dignityImpact: analyzeDignityImpact(issue),
    libertyRestriction: analyzeLibertyRestriction(issue),
    proceduralFairness: analyzeProceduralFairness(issue),
    informationalSelfDetermination: analyzeInformationalSelfDetermination(issue),
    conclusion: 'Article 21 analysis must treat privacy, dignity, liberty, and procedural fairness as interlocking constitutional values that can be violated even when the state claims a legitimate regulatory purpose.',
  };
}
