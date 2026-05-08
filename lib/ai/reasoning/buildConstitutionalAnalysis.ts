import { JudgeSideType, TranscriptEntry } from '@lib/ai/types';
import { classifyIssue } from './classifyIssue';
import {
  ConstitutionalAnalysisOutput,
  ConstitutionalIssue,
  JudicialReasoningBlock,
} from './types';
import { buildProportionalityAnalysis } from './proportionality';
import { buildArticle14Analysis } from './article14';
import { buildArticle19Analysis } from './article19';
import { buildArticle21Analysis } from './article21';
import { buildDueProcessAnalysis } from './dueProcess';

export interface BuildConstitutionalAnalysisArgs {
  mootTitle: string;
  selectedSide: JudgeSideType;
  studentArgument: string;
  transcript: TranscriptEntry[];
}

function renderBlock(block: JudicialReasoningBlock): string {
  return [
    `${block.heading}:`,
    `${block.observation}`,
    `${block.detail}`,
    `Questions:`,
    ...block.questions.map((question) => `- ${question}`),
  ].join('\n');
}

function buildConstitutionalIssue({
  mootTitle,
  selectedSide,
  studentArgument,
  transcript,
}: BuildConstitutionalAnalysisArgs): ConstitutionalIssue {
  const categories = classifyIssue({ mootTitle, studentArgument, transcript });
  const transcriptContext = transcript.length
    ? transcript.map((entry) => `${entry.speaker}: ${entry.message}`).join(' | ')
    : 'No prior transcript available.';

  const petitionerPosition =
    selectedSide === 'Petitioner'
      ? studentArgument
      : 'The petitioner contests the measure as disproportionate and constitutionally infirm under fundamental rights jurisprudence.';

  const statePosition =
    selectedSide === 'Respondent'
      ? studentArgument
      : 'The state advances the measure as necessary to protect a legitimate public interest while acknowledging the need to minimize rights intrusion.';

  return {
    title: mootTitle,
    description: `The facts describe a constitutional conflict involving ${categories.join(', ').toLowerCase()}.`,
    categories,
    facts: `The moot concerns ${mootTitle}. The student counsel is arguing as the ${selectedSide.toLowerCase()} side. ${transcriptContext}`,
    petitionerPosition,
    statePosition,
    transcriptContext,
  };
}

export function buildConstitutionalAnalysis({
  mootTitle,
  selectedSide,
  studentArgument,
  transcript,
}: BuildConstitutionalAnalysisArgs): string {
  const issue = buildConstitutionalIssue({ mootTitle, selectedSide, studentArgument, transcript });
  const proportionality = buildProportionalityAnalysis(issue);
  const article14 = buildArticle14Analysis(issue);
  const article19 = buildArticle19Analysis(issue);
  const article21 = buildArticle21Analysis(issue);
  const dueProcess = buildDueProcessAnalysis(issue);

  const tensions = [
    `Whether the stated state aim is legitimate and sufficiently connected to the challenged restriction.`,
    `Whether the measure is necessary and narrowly tailored in light of less intrusive alternatives.`,
    `Whether the interference with equality, expression, privacy, dignity, or liberty is proportionate to the asserted public interest.`,
    `Whether procedural safeguards, classification validity, and judicial oversight protect against arbitrariness and state overreach.`,
  ];

  const observations = [
    `The analysis must keep the state justification under active challenge rather than accept it at face value.`,
    `The bench should demand precise connection between the asserted aim and the means chosen.`,
    `If the issue implicates Article 21, focus on whether liberty, dignity, and informational self-determination are compromised without adequate process.`,
    `If the issue implicates Article 14 or Article 19, test whether the classification and restriction are reasonable, nondiscriminatory, and sufficiently narrow.`,
  ];

  const output: ConstitutionalAnalysisOutput = {
    facts: issue.facts,
    issues: [
      issue.description,
      `Petitioner: ${issue.petitionerPosition}`,
      `State: ${issue.statePosition}`,
    ],
    tensions,
    proportionality,
    article14,
    article19,
    article21,
    dueProcess,
    observations,
  };

  return [
    `FACTS:\n${output.facts}`,
    `ISSUES:\n- ${output.issues.join('\n- ')}`,
    `CONSTITUTIONAL TENSIONS:\n- ${output.tensions.join('\n- ')}`,
    `PROPORTIONALITY ANALYSIS:\n${renderBlock(output.proportionality.legitimateAim)}\n\n${renderBlock(output.proportionality.rationalNexus)}\n\n${renderBlock(output.proportionality.necessity)}\n\n${renderBlock(output.proportionality.balancing)}\n\nConclusion:\n${output.proportionality.conclusion}`,
    `ARTICLE 14 ANALYSIS:\n${renderBlock(output.article14.equalityImpact)}\n\n${renderBlock(output.article14.reasonableClassification)}\n\n${renderBlock(output.article14.intelligibleDifferentia)}\n\n${renderBlock(output.article14.rationalRelation)}\n\n${renderBlock(output.article14.manifestArbitrariness)}\n\n${renderBlock(output.article14.discriminatoryEffect)}\n\nConclusion:\n${output.article14.conclusion}`,
    `ARTICLE 19 ANALYSIS:\n${renderBlock(output.article19.speechRestriction)}\n\n${renderBlock(output.article19.chillingEffect)}\n\n${renderBlock(output.article19.publicOrderJustification)}\n\n${renderBlock(output.article19.leastRestrictiveMeans)}\n\n${renderBlock(output.article19.freedomImpact)}\n\n${renderBlock(output.article19.restrictionReasonableness)}\n\nConclusion:\n${output.article19.conclusion}`,
    `ARTICLE 21 ANALYSIS:\n${renderBlock(output.article21.privacyImpact)}\n\n${renderBlock(output.article21.dignityImpact)}\n\n${renderBlock(output.article21.libertyRestriction)}\n\n${renderBlock(output.article21.proceduralFairness)}\n\n${renderBlock(output.article21.informationalSelfDetermination)}\n\nConclusion:\n${output.article21.conclusion}`,
    `DUE PROCESS ANALYSIS:\n${renderBlock(output.dueProcess.fairProcedure)}\n\n${renderBlock(output.dueProcess.arbitrariness)}\n\n${renderBlock(output.dueProcess.safeguards)}\n\n${renderBlock(output.dueProcess.oversight)}\n\n${renderBlock(output.dueProcess.stateOverreach)}\n\nConclusion:\n${output.dueProcess.conclusion}`,
    `PRELIMINARY OBSERVATIONS:\n- ${output.observations.join('\n- ')}`,
  ].join('\n\n');
}
