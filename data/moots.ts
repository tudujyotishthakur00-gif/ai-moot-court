import { MootProblem } from '@types';

type ConstitutionalComplexity = {
  articles: MootProblem['articles'];
  facts: string[];
  issues: string[];
  provisions: string[];
  petitionerKeyPoints: string[];
  respondentKeyPoints: string[];
  precedents: MootProblem['precedents'];
};

function uniqueValues<T>(values: T[]): T[] {
  return Array.from(new Set(values));
}

function injectConstitutionalComplexity(
  baseProblem: MootProblem,
  complexity: ConstitutionalComplexity
): MootProblem {
  return {
    ...baseProblem,
    articles: uniqueValues([...baseProblem.articles, ...complexity.articles]),
    facts: [...baseProblem.facts, ...complexity.facts],
    issues: [...baseProblem.issues, ...complexity.issues],
    provisions: uniqueValues([...baseProblem.provisions, ...complexity.provisions]),
    petitionerArgument: {
      ...baseProblem.petitionerArgument,
      keyPoints: [...baseProblem.petitionerArgument.keyPoints, ...complexity.petitionerKeyPoints],
    },
    respondentArgument: {
      ...baseProblem.respondentArgument,
      keyPoints: [...baseProblem.respondentArgument.keyPoints, ...complexity.respondentKeyPoints],
    },
    precedents: [...baseProblem.precedents, ...complexity.precedents],
  };
}

const baseMootProblems: MootProblem[] = [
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

export const mootProblems: MootProblem[] = [
  injectConstitutionalComplexity(baseMootProblems[0], {
    articles: ['Article 19', 'Article 21', 'Article 226'],
    facts: [
      'The policy was issued by municipal circular without prior publication, stakeholder consultation, or a reasoned order explaining why mobile vendors were excluded from peak trading hours.',
      'Several vendors allege that the policy was enforced selectively near commercial malls while similarly crowded private market zones were exempted.',
      'The petitioners approach the High Court under Article 226 seeking interim relief before the festival trading season begins.',
    ],
    issues: [
      'Whether the municipal circular is vulnerable under Article 226 for violating natural justice and procedural fairness.',
      'Whether the restriction on vending hours also burdens Article 19(1)(g) and the Article 21 right to livelihood.',
      'Whether selective enforcement creates a combined substantive equality and procedural arbitrariness problem.',
    ],
    provisions: ['Article 19(1)(g)', 'Article 21', 'Article 226', 'Principles of natural justice', 'Right to livelihood'],
    petitionerKeyPoints: [
      'The classification interacts with livelihood, occupation, and fair procedure rather than Article 14 alone',
      'Selective exemptions show manifest arbitrariness in both design and enforcement',
      'Article 226 review is necessary because immediate seasonal loss cannot be repaired later',
    ],
    respondentKeyPoints: [
      'Municipal authorities need flexible delegated powers to manage congestion during peak periods',
      'Article 226 relief should be restrained where disputed facts require administrative assessment',
      'The temporary restriction regulates time and place, not the core right to carry on trade',
    ],
    precedents: [
      {
        caseName: 'Olga Tellis v. Bombay Municipal Corporation',
        year: '1985',
        summary: 'Recognized livelihood as an important facet of Article 21 while allowing lawful municipal regulation with fair procedure.',
      },
      {
        caseName: 'Bennett Coleman & Co. v. Union of India',
        year: '1973',
        summary: 'Held that the real effect of state action on fundamental rights must be examined beyond formal classification.',
      },
    ],
  }),
  injectConstitutionalComplexity(baseMootProblems[1], {
    articles: ['Article 14', 'Article 21', 'Article 32'],
    facts: [
      'The prohibition was imposed after intelligence alerts warned of coordinated violence, but the order did not disclose any area-specific assessment or review mechanism.',
      'Police permitted government-sponsored cultural marches inside the restricted zone while denying permission to opposition groups and student associations.',
      'The petitioners move the Supreme Court under Article 32, arguing that the order creates an emergency-like suspension of democratic dissent without a formal emergency proclamation.',
    ],
    issues: [
      'Whether public order can justify a blanket speech and assembly ban without narrow tailoring or periodic review.',
      'Whether selective permission for state-aligned gatherings violates Article 14 and chills Article 19 freedoms.',
      'Whether Article 32 relief is appropriate where the order resembles an emergency measure but bypasses constitutional safeguards.',
      'Whether the restriction also impairs Article 21 liberty interests by enabling preventive detention-like crowd control.',
    ],
    provisions: ['Article 14', 'Article 21', 'Article 32', 'Emergency powers limits', 'Doctrine of proportionality'],
    petitionerKeyPoints: [
      'Public order cannot become a shortcut for suppressing disfavored speech',
      'The order discriminates by viewpoint because state-aligned gatherings were allowed',
      'Article 32 scrutiny is urgent where ordinary protest rights are suspended across a large zone',
    ],
    respondentKeyPoints: [
      'Intelligence-based preventive restrictions deserve deference during credible security threats',
      'The temporary order preserves public order without declaring an emergency',
      'Different treatment of official processions is justified by security planning and route control',
    ],
    precedents: [
      {
        caseName: 'Anuradha Bhasin v. Union of India',
        year: '2020',
        summary: 'Required restrictions affecting fundamental rights to be reasoned, proportionate, temporary, and subject to review.',
      },
      {
        caseName: 'Madhu Limaye v. Sub-Divisional Magistrate',
        year: '1970',
        summary: 'Explained limits on preventive public order restrictions and the need to avoid excessive restraints on liberty.',
      },
    ],
  }),
  injectConstitutionalComplexity(baseMootProblems[2], {
    articles: ['Article 14', 'Article 19', 'Article 32', 'Article 226'],
    facts: [
      'The directive was issued under delegated rule-making authority after a border security incident, with immediate effect and no parliamentary tabling before enforcement.',
      'Journalists, lawyers, and religious minority organizations allege that metadata mapping can reveal confidential sources, association networks, and worship patterns.',
      'A group of petitioners files parallel Article 32 and Article 226 proceedings after conflicting interim orders from two High Courts.',
    ],
    issues: [
      'Whether national security can justify bulk metadata retention without independent authorization, minimization, and deletion safeguards.',
      'Whether the delegated legislation exceeds the parent statute by creating a surveillance architecture not contemplated by Parliament.',
      'Whether privacy, free association, press freedom, and equality concerns must be balanced together under proportionality.',
      'Whether parallel Article 32 and Article 226 proceedings should be consolidated to avoid conflicting constitutional remedies.',
    ],
    provisions: ['Article 14', 'Article 19(1)(a)', 'Article 19(1)(c)', 'Article 32', 'Article 226', 'Delegated legislation limits'],
    petitionerKeyPoints: [
      'Bulk retention turns privacy intrusion into a structural democratic-rights problem',
      'Delegated legislation cannot create a rights-infringing surveillance regime without clear legislative authorization',
      'Conflicting High Court orders make Article 32 intervention necessary for a uniform constitutional standard',
    ],
    respondentKeyPoints: [
      'National security requires rapid technical measures that cannot always await ordinary legislative sequencing',
      'Metadata retention is less intrusive than content interception and can be governed by internal safeguards',
      'High Courts should first develop factual records before Supreme Court-wide relief is granted',
    ],
    precedents: [
      {
        caseName: 'Modern Dental College v. State of Madhya Pradesh',
        year: '2016',
        summary: 'Applied proportionality to balance individual rights against legitimate state objectives.',
      },
      {
        caseName: 'In re Delhi Laws Act',
        year: '1951',
        summary: 'Set limits on delegated legislation and essential legislative functions.',
      },
    ],
  }),
  {
    id: 'religious-freedom-equality',
    title: 'Religious Freedom, Equality & Public Access',
    articles: ['Article 14', 'Article 21', 'Article 25', 'Article 32'],
    difficulty: 'Advanced',
    description: 'A constitutional challenge to exclusionary religious-entry rules where denominational autonomy conflicts with equality and dignity.',
    facts: [
      'A public charitable trust managing a centuries-old religious institution bars women of a particular age group from entering the inner sanctum during annual ceremonies.',
      'The trust receives state security support, public funds for crowd management, and tax concessions linked to heritage preservation.',
      'Petitioners argue that the exclusion violates equality, dignity, and access to public religious spaces, while the trust invokes essential religious practice and denominational autonomy.',
      'The state files an affidavit stating it is unable to enforce anti-discrimination norms during the ceremony because of a credible threat of mass unrest.',
    ],
    issues: [
      'Whether Article 25 protects the exclusion as an essential religious practice or whether Article 14 equality and Article 21 dignity override it.',
      'Whether state support and public funding convert the institution into a site subject to heightened constitutional scrutiny.',
      'Whether the state can cite public order risks to delay enforcement of equality rights.',
      'Whether Article 32 relief should frame continuing mandamus for phased compliance and protection of worshippers.',
    ],
    provisions: ['Article 14', 'Article 21', 'Article 25', 'Article 32', 'Essential religious practice doctrine', 'Constitutional morality'],
    bench: [
      { name: 'Justice Leela Menon', role: 'Chief Justice', experience: '16 years on bench' },
      { name: 'Justice Farhan Qureshi', role: 'Senior Judge', experience: '13 years with religious freedom cases' },
      { name: 'Justice Ishan Kapoor', role: 'Judge', experience: '9 years focusing on equality and dignity jurisprudence' },
    ],
    petitionerArgument: {
      title: 'Constitutional Morality and Equal Worship',
      summary: 'Religious freedom cannot authorize exclusion that denies equal dignity and public access to worship.',
      keyPoints: [
        'Article 25 is subject to public order, morality, health, and other fundamental rights',
        'State support creates a constitutional obligation to prevent discriminatory exclusion',
        'Public order risks require protective enforcement, not postponement of equality',
      ],
    },
    respondentArgument: {
      title: 'Denominational Autonomy and Ritual Integrity',
      summary: 'The restriction is a protected religious practice and courts should avoid theological restructuring.',
      keyPoints: [
        'The institution has a distinct denomination and long-standing ritual identity',
        'Article 25 protects sincere religious practice unless the state proves direct constitutional harm',
        'Immediate enforcement could produce public disorder and undermine orderly compliance',
      ],
    },
    precedents: [
      {
        caseName: 'Indian Young Lawyers Association v. State of Kerala',
        year: '2018',
        summary: 'Considered the conflict between religious practice, equality, dignity, and constitutional morality.',
      },
      {
        caseName: 'Shirur Mutt Case',
        year: '1954',
        summary: 'Articulated the essential religious practice doctrine and protection of religious denomination autonomy.',
      },
    ],
  },
  {
    id: 'federal-emergency-delegation',
    title: 'Federal Emergency Powers & Delegated Legislation',
    articles: ['Article 14', 'Article 19', 'Article 21', 'Article 32', 'Article 226'],
    difficulty: 'Advanced',
    description: 'A dispute over central emergency health directions that override state policy, restrict movement, and delegate broad enforcement powers.',
    facts: [
      'After a fast-spreading public health emergency, the Union issues directions requiring all states to adopt a uniform digital movement-pass system within 48 hours.',
      'Several states object that the directions override local health policy, impose unfunded compliance burdens, and delegate coercive enforcement to private platform operators.',
      'Civil society petitioners allege that the pass system restricts movement, employment, medical access, and privacy without clear exemptions or appeal mechanisms.',
      'One High Court grants interim protection for medical travel while another refuses relief, prompting petitions under Articles 32 and 226.',
    ],
    issues: [
      'Whether emergency public health directions can override state autonomy without a clear federal standard and cooperative consultation.',
      'Whether restrictions on movement, work, and medical access violate Articles 19 and 21 when exemptions are vague or technologically inaccessible.',
      'Whether delegated enforcement by private platforms is excessive delegation and violates Article 14 non-arbitrariness.',
      'Whether conflicting High Court orders require Supreme Court intervention under Article 32 while preserving Article 226 remedies.',
    ],
    provisions: ['Article 14', 'Article 19(1)(d)', 'Article 19(1)(g)', 'Article 21', 'Article 32', 'Article 226', 'Federalism', 'Excessive delegation'],
    bench: [
      { name: 'Justice Prakash Banerjee', role: 'Chief Justice', experience: '17 years on bench' },
      { name: 'Justice Amrita Sethi', role: 'Senior Judge', experience: '12 years with federalism disputes' },
      { name: 'Justice N. Krishnan', role: 'Judge', experience: '10 years focusing on administrative law' },
    ],
    petitionerArgument: {
      title: 'Emergency Power Under Constitutional Limits',
      summary: 'Urgency cannot erase federal limits, fair procedure, equality, and access to essential services.',
      keyPoints: [
        'Emergency governance still requires legality, proportionality, and non-arbitrary exemptions',
        'Private platform enforcement creates opaque delegated coercive power',
        'Conflicting High Court orders require a uniform rights-protective standard',
      ],
    },
    respondentArgument: {
      title: 'Coordinated National Response',
      summary: 'A uniform pass system is necessary to control a rapidly evolving emergency across state borders.',
      keyPoints: [
        'The Union may coordinate national measures during inter-state public health threats',
        'Temporary movement restrictions are justified by urgent risk and administrative necessity',
        'Digital platform operators perform ministerial implementation under government supervision',
      ],
    },
    precedents: [
      {
        caseName: 'S.R. Bommai v. Union of India',
        year: '1994',
        summary: 'Recognized federalism as a basic constitutional feature and constrained central power over states.',
      },
      {
        caseName: 'A.K. Roy v. Union of India',
        year: '1982',
        summary: 'Examined preventive and emergency-like state powers against personal liberty and procedural safeguards.',
      },
    ],
  },
];
