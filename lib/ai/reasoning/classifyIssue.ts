import { TranscriptEntry } from '@lib/ai/types';
import { LegalIssueCategory } from './types';

export interface IssueClassificationInput {
  mootTitle: string;
  studentArgument: string;
  transcript: TranscriptEntry[];
}

const classificationMap: Array<{ category: LegalIssueCategory; terms: RegExp[] }> = [
  {
    category: 'PRIVACY',
    terms: [
      /privacy/i,
      /personal data/i,
      /metadata/i,
      /informational self-determination/i,
      /data retention/i,
      /surveillance/i,
    ],
  },
  {
    category: 'SURVEILLANCE',
    terms: [
      /surveillance/i,
      /monitoring/i,
      /data retention/i,
      /wiretap/i,
      /tracking/i,
      /metadata/i,
    ],
  },
  {
    category: 'FREE_SPEECH',
    terms: [
      /speech/i,
      /expression/i,
      /censorship/i,
      /press/i,
      /publication/i,
      /internet shutdown/i,
      /prior restraint/i,
    ],
  },
  {
    category: 'DUE_PROCESS',
    terms: [
      /due process/i,
      /fair procedure/i,
      /arbitrary/i,
      /procedure/i,
      /notice/i,
      /hearing/i,
      /judicial review/i,
    ],
  },
  {
    category: 'NATIONAL_SECURITY',
    terms: [
      /national security/i,
      /terror/i,
      /public safety/i,
      /state interest/i,
      /law and order/i,
    ],
  },
  {
    category: 'DIGNITY',
    terms: [
      /dignity/i,
      /self-respect/i,
      /honour/i,
      /humiliation/i,
      /autonomy/i,
    ],
  },
  {
    category: 'LIBERTY',
    terms: [
      /liberty/i,
      /life and personal liberty/i,
      /freedom/i,
      /autonomy/i,
      /choice/i,
    ],
  },
  {
    category: 'EQUALITY',
    terms: [
      /equality/i,
      /equal treatment/i,
      /equal protection/i,
      /reservation/i,
      /discrimination/i,
      /apartheid/i,
    ],
  },
  {
    category: 'CLASSIFICATION',
    terms: [
      /classification/i,
      /class of persons/i,
      /reasonable classification/i,
      /identifiable class/i,
      /meaningful differentia/i,
    ],
  },
  {
    category: 'ARBITRARINESS',
    terms: [
      /arbitrariness/i,
      /arbitrary/i,
      /manifest arbitrariness/i,
      /capricious/i,
      /irrational/i,
    ],
  },
  {
    category: 'FREE_MOVEMENT',
    terms: [
      /movement/i,
      /travel/i,
      /residence/i,
      /interstate/i,
      /immigration/i,
      /shutdown/i,
    ],
  },
  {
    category: 'ASSOCIATION',
    terms: [
      /association/i,
      /assembly/i,
      /union/i,
      /organization/i,
      /membership/i,
      /collective/i,
    ],
  },
  {
    category: 'OCCUPATION',
    terms: [
      /profession/i,
      /occupation/i,
      /trade/i,
      /business/i,
      /employment/i,
      /licensing/i,
    ],
  },
  {
    category: 'PRESS_FREEDOM',
    terms: [
      /press/i,
      /journalism/i,
      /media/i,
      /publication/i,
      /censorship/i,
      /newspaper/i,
      /broadcast/i,
    ],
  },
];

export function classifyIssue({ mootTitle, studentArgument, transcript }: IssueClassificationInput): LegalIssueCategory[] {
  const transcriptText = transcript.map((entry) => `${entry.speaker}: ${entry.message}`).join(' ');
  const combinedText = [mootTitle, studentArgument, transcriptText].join(' ').toLowerCase();
  const categories = new Set<LegalIssueCategory>();

  for (const entry of classificationMap) {
    if (entry.terms.some((pattern) => pattern.test(combinedText))) {
      categories.add(entry.category);
    }
  }

  if (categories.size === 0) {
    categories.add('LIBERTY');
  }

  return Array.from(categories);
}
