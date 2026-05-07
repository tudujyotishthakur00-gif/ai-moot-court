import { MootProblem } from '@types';

export const mootProblems: MootProblem[] = [
  {
    id: 'equality-article-14',
    title: 'State Action & Substantive Equality',
    articles: ['Article 14'],
    difficulty: 'Advanced',
    description: 'A challenge to a municipal policy that treats mobile vendors differently from established retail storefronts.',
    facts: [
      'The municipality adopted a market zoning policy that requires fixed retail establishments to obtain trade licenses while mobile vendors are limited to designated stalls and shorter trading hours.',
      'Mobile vendors argue the policy restricts their right to livelihood and imposes an unfair burden on informal traders.',
      'The state contends the rule is a rational measure to promote traffic safety and preserve urban aesthetics.',
    ],
    issues: [
      'Whether the municipality policy violates Article 14 by creating an arbitrary classification.',
      'Whether differential regulation of mobile vendors is justified by a legitimate state objective.',
      'Whether informal traders deserve substantive equality protections in municipal licensing.',
    ],
    provisions: ['Article 14 of the Constitution of India', 'Doctrine of arbitrariness', 'Reasonable classification test'],
    bench: [
      { name: 'Justice Meera Joshi', role: 'Chief Justice', experience: '15 years on bench' },
      { name: 'Justice Arjun Sen', role: 'Senior Judge', experience: '12 years specializing in constitutional law' },
      { name: 'Justice Kavita Rao', role: 'Judge', experience: '10 years with focus on equality jurisprudence' },
    ],
    petitionerArgument: {
      title: 'Equality in Access and Opportunity',
      summary: 'The policy imposes unequal treatment on similarly situated traders and lacks a rational basis.',
      keyPoints: ['Mobile vendors and storefronts perform comparable economic activity', 'State objective can be achieved by uniform safety standards', 'Policy discriminates against informal sector workers'],
    },
    respondentArgument: {
      title: 'Differentiated Regulation for Public Order',
      summary: 'The classification is fair and necessary to protect urban order and pedestrian safety.',
      keyPoints: ['Fixed shops have greater infrastructure and can comply with licensing requirements', 'Mobile vendors pose unique challenges that justify limitations', 'The measure is proportionate and relevant to municipal goals'],
    },
    precedents: [
      {
        caseName: 'E.P. Royappa v. State of Tamil Nadu',
        year: '1974',
        summary: 'Affirmed that equality under Article 14 is not mere formal equality but must be substantive and non-arbitrary.',
      },
      {
        caseName: 'State of West Bengal v. Anwar Ali Sarkar',
        year: '1952',
        summary: 'Held that arbitrary classification is violative of Article 14 even if there is a state objective.',
      },
    ],
  },
  {
    id: 'speech-article-19',
    title: 'Free Speech & Assembly in Public Protest',
    articles: ['Article 19'],
    difficulty: 'Intermediate',
    description: 'A public interest litigation over restrictions placed on protesters during a national festival.',
    facts: [
      'A state government issued broad prohibitions on public assemblies within a 5-kilometer radius of the festival venue.',
      'Civil liberties groups maintain that the order suppresses peaceful protest and has no precise standards for authorization.',
      'The state defends the restrictions as necessary for public safety and uninterrupted celebrations.',
    ],
    issues: [
      'Whether the notification violates Article 19(1)(a) and Article 19(1)(b).',
      'Whether restrictions are reasonable under Article 19(2).',
      'Whether the limit is overly vague and disproportionate.',
    ],
    provisions: ['Article 19(1)(a)', 'Article 19(1)(b)', 'Article 19(2)'],
    bench: [
      { name: 'Justice Rina Patil', role: 'Chief Justice', experience: '14 years on bench' },
      { name: 'Justice Sohail Ahmed', role: 'Senior Judge', experience: '11 years with civil liberties cases' },
      { name: 'Justice Nidhi Varma', role: 'Judge', experience: '9 years focusing on fundamental rights' },
    ],
    petitionerArgument: {
      title: 'Preserving Democratic Expression',
      summary: 'The restrictions are vague, overbroad, and suppress critical speech around a public event.',
      keyPoints: ['Peaceful assembly is central to Article 19 freedoms', '5-kilometer rule lacks narrow tailoring', 'State has other less restrictive alternatives'],
    },
    respondentArgument: {
      title: 'Safety & Order During Public Celebration',
      summary: 'The restriction protects public order and is based on valid safety concerns.',
      keyPoints: ['Large gatherings threaten crowd safety', 'The state may impose reasonable restrictions', 'The measure is temporary and context-sensitive'],
    },
    precedents: [
      {
        caseName: 'Shreya Singhal v. Union of India',
        year: '2015',
        summary: 'Highlighted the need for precise and narrowly drawn restrictions on free speech.',
      },
      {
        caseName: 'Indian Express Newspapers v. Union of India',
        year: '1985',
        summary: 'Established reasonable restrictions must be consistent with the fundamental right and public order requirements.',
      },
    ],
  },
  {
    id: 'privacy-article-21',
    title: 'Digital Privacy & Data Retention',
    articles: ['Article 21'],
    difficulty: 'Beginner',
    description: 'A constitutional challenge to a surveillance directive requiring retention of personal digital metadata.',
    facts: [
      'A government directive mandates telecom providers to retain user metadata for two years without individualized judicial oversight.',
      'Individuals affected by the policy claim it violates privacy and dignity guaranteed by Article 21.',
      'The state asserts the measure is necessary for crime prevention and national security.',
    ],
    issues: [
      'Whether metadata retention infringes the right to privacy.',
      'Whether the directive is proportionate as part of a lawful procedure.',
      'Whether there is adequate protection against abuse.',
    ],
    provisions: ['Article 21 of the Constitution of India', 'Right to privacy', 'Doctrine of due process'],
    bench: [
      { name: 'Justice Aarti Nair', role: 'Chief Justice', experience: '13 years on bench' },
      { name: 'Justice Dev Malhotra', role: 'Senior Judge', experience: '11 years specializing in rights cases' },
      { name: 'Justice Sanjay Iyer', role: 'Judge', experience: '8 years with technology law' },
    ],
    petitionerArgument: {
      title: 'Privacy as a Fundamental Threshold',
      summary: 'The policy is intrusive and lacks safeguards necessary to satisfy Article 21.',
      keyPoints: ['Metadata retention chills personal autonomy', 'There is no independent review mechanism', 'The directive is disproportionate to security goals'],
    },
    respondentArgument: {
      title: 'Security in the Digital Age',
      summary: 'The directive is a lawful, reasonable safeguard to support criminal investigations.',
      keyPoints: ['Retention supports legitimate law enforcement needs', 'The state can regulate telecom providers', 'Safeguards can be built in through internal compliance'],
    },
    precedents: [
      {
        caseName: 'Justice K.S. Puttaswamy v. Union of India',
        year: '2017',
        summary: 'Confirmed privacy as intrinsic to Article 21 and requiring stricter review of intrusion.',
      },
      {
        caseName: 'Kharak Singh v. State of Uttar Pradesh',
        year: '1963',
        summary: 'Early articulation of privacy and prohibited mechanical surveillance.',
      },
    ],
  },
];
