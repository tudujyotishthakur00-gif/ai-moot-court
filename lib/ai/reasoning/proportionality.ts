import { ConstitutionalIssue, JudicialReasoningBlock, ProportionalityAnalysis } from './types';

function inferStateAim(issue: ConstitutionalIssue): string {
  if (issue.categories.includes('NATIONAL_SECURITY')) {
    return 'national security or public safety';
  }

  if (issue.categories.includes('SURVEILLANCE')) {
    return 'prevention of unlawful conduct through targeted surveillance';
  }

  if (issue.categories.includes('FREE_SPEECH')) {
    return 'protecting public order while preserving expression';
  }

  if (issue.categories.includes('PRIVACY')) {
    return 'managing information flows consistent with regulatory objectives';
  }

  return 'reconciling state interests with individual constitutional rights';
}

export function analyzeLegitimateAim(issue: ConstitutionalIssue): JudicialReasoningBlock {
  const aim = inferStateAim(issue);

  return {
    heading: 'Legitimate Aim',
    observation: `The first question is whether the state measure pursues a legitimate constitutional objective, such as ${aim}.`,
    detail: `The bench should require the parties to identify the concrete purpose behind the challenged action and determine whether that purpose is permissible under the Constitution. The aim must not be a disguised restriction on fundamental freedoms.`,
    questions: [
      `What is the precise public interest the state claims to advance?`,
      `Does that interest fall within the scope of a legitimate constitutional aim?`,
      `Is the asserted objective stated with sufficient specificity to avoid vague or pretextual justification?`,
    ],
  };
}

export function analyzeRationalNexus(issue: ConstitutionalIssue): JudicialReasoningBlock {
  return {
    heading: 'Rational Nexus',
    observation: 'The challenged measure must bear a rational connection to the legitimate aim that the state advances.',
    detail: `The bench should test whether the restriction is logically suited to address the identified objective without imposing unrelated collateral burdens on rights. This step protects against measures that are arbitrary in design or scope.`,
    questions: [
      `Is there a clear link between the asserted state aim and the chosen means?`,
      `Does the measure address the source of the perceived harm directly?`,
      `Could the same objective be achieved by a narrower instrument?`,
    ],
  };
}

export function analyzeNecessity(issue: ConstitutionalIssue): JudicialReasoningBlock {
  const candidateAlternatives = issue.categories.includes('SURVEILLANCE')
    ? 'targeted warrants, stricter retention limits, and stronger audit mechanisms'
    : 'less intrusive alternatives that preserve core rights while advancing the state aim';

  return {
    heading: 'Necessity',
    observation: 'The bench must determine whether the state has chosen the least rights-intrusive means available to achieve its legitimate aim.',
    detail: `This step requires examining whether the measure is overbroad or whether narrower options such as ${candidateAlternatives} would adequately serve the public interest. The burden is on the state to justify the absence of a less restrictive path.`,
    questions: [
      `Are there less intrusive alternatives that would still achieve the legitimate objective?`,
      `Does the proposed restriction go beyond what is necessary to address the concern?`,
      `Has the state demonstrated that a less restrictive alternative would be insufficient?`,
    ],
  };
}

export function analyzeBalancing(issue: ConstitutionalIssue): JudicialReasoningBlock {
  const protectedValues = issue.categories.includes('PRIVACY')
    ? 'privacy and informational autonomy'
    : issue.categories.includes('FREE_SPEECH')
    ? 'freedom of expression'
    : issue.categories.includes('DIGNITY')
    ? 'personal dignity'
    : 'liberty and fundamental rights';

  return {
    heading: 'Balancing / Proportionality Stricto Sensu',
    observation: `The court must weigh the intrusion on ${protectedValues} against the asserted public interest.`,
    detail: `This analysis should not treat the state interest as automatically prevailing. It must compare the severity of the burden on individuals with the benefits the measure produces, and determine whether the balance favors constitutional protection.`,
    questions: [
      `How significant is the burden imposed on rights-bearing individuals?`,
      `Do the benefits of the measure justify that burden in the constitutional context?`,
      `Would the restriction have a disproportionate effect on vulnerable or marginalized groups?`,
    ],
  };
}

export function buildProportionalityAnalysis(issue: ConstitutionalIssue): ProportionalityAnalysis {
  return {
    legitimateAim: analyzeLegitimateAim(issue),
    rationalNexus: analyzeRationalNexus(issue),
    necessity: analyzeNecessity(issue),
    balancing: analyzeBalancing(issue),
    conclusion: 'The proportionality analysis must remain grounded in concrete facts, not abstract assertions, and should expose any disconnect between the state’s justification and the rights infringement it imposes.',
  };
}
