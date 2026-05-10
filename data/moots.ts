export interface BenchMember {
  name: string;
  role: string;
  experience: string;
}

export interface Moot {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  problemStatement: string;
  bench: BenchMember[];
  // AI-ready data for mock interactions
  petitionerArgs: string[];
  respondentArgs: string[];
}

export const MOOTS: Moot[] = [
  {
    id: 'beginner-privacy-case',
    title: 'The Right to Privacy in the Digital Age',
    description: 'A foundational case examining whether data collection by a social media app violates the Right to Privacy under Article 21.',
    level: 'Beginner',
    difficulty: 'easy',
    tags: ['Article 21', 'Privacy', 'Data Protection'],
    bench: [
      { name: 'Justice Meera Joshi', role: 'Chief Justice', experience: '15 years' },
      { name: 'Justice Arjun Sen', role: 'Senior Judge', experience: '12 years' },
      { name: 'Justice Kavita Rao', role: 'Judge', experience: '10 years' },
    ],
    problemStatement: 'A new social media app, "ConnectSphere," has a mandatory data-sharing policy with third-party advertisers. A PIL has been filed claiming this violates the fundamental Right to Privacy. The case explores the basic tenets of Puttaswamy v. Union of India.',
    petitionerArgs: ['The policy is a disproportionate infringement on privacy.', 'Users do not give meaningful consent.'],
    respondentArgs: ['Data sharing is essential for a free service.', 'The terms of service are clear and accepted by users.'],
  },
  {
    id: 'intermediate-sedition-case',
    title: 'Sedition and Freedom of Speech',
    description: 'An intermediate case on the constitutional validity of Section 124A of the IPC (Sedition) and its conflict with Article 19(1)(a).',
    level: 'Intermediate',
    difficulty: 'medium',
    tags: ['Article 19', 'Sedition', 'Free Speech'],
    bench: [
      { name: 'Justice Rina Patil', role: 'Chief Justice', experience: '14 years' },
      { name: 'Justice Sohail Ahmed', role: 'Senior Judge', experience: '11 years' },
      { name: 'Justice Nidhi Varma', role: 'Judge', experience: '9 years' },
    ],
    problemStatement: 'A journalist is charged with sedition for publishing an article critical of government policy. The case challenges the colonial-era sedition law as being incompatible with the freedom of speech and expression guaranteed by the Constitution.',
    petitionerArgs: ['Section 124A has a chilling effect on free speech.', 'The law is vague and overbroad.'],
    respondentArgs: ['Reasonable restrictions on speech are necessary for national security.', 'The article incited disaffection towards the government.'],
  },
  {
    id: 'advanced-federalism-case',
    title: 'The Doctrine of Federalism and GST',
    description: 'An advanced case dealing with complex questions of fiscal federalism, concerning the powers of the GST Council and the autonomy of states.',
    level: 'Advanced',
    difficulty: 'hard',
    tags: ['Federalism', 'GST', 'Taxation', 'Article 246A'],
    problemStatement: 'Several states have challenged the binding nature of the GST Council\'s recommendations, arguing that it infringes upon their fiscal autonomy and the basic structure of federalism. The case requires a deep dive into the nuances of cooperative and fiscal federalism.',
    bench: [
      { name: 'Justice Prakash Banerjee', role: 'Chief Justice', experience: '17 years' },
      { name: 'Justice Amrita Sethi', role: 'Senior Judge', experience: '12 years' },
      { name: 'Justice N. Krishnan', role: 'Judge', experience: '10 years' },
    ],
    petitionerArgs: ['The GST Council\'s recommendations cannot be binding on state legislatures.', 'The current structure violates the principles of fiscal federalism.'],
    respondentArgs: ['A uniform tax structure requires binding recommendations for national economic unity.', 'The GST Council is a constitutional body representing both Centre and States.'],
  },
];
