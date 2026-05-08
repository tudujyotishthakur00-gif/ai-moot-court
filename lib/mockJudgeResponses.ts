import { TranscriptEntry, MootArticle, MootSide } from '@types';

export type JudgeSideType = 'CHIEF_JUSTICE' | 'JUSTICE_SEN' | 'JUSTICE_RAO';

export interface JudgePersona {
  name: string;
  role: string;
  id: JudgeSideType;
  style: 'analytical' | 'pragmatic' | 'sympathetic';
}

export const JUDGE_PERSONAS: Record<string, JudgePersona> = {
  CHIEF_JUSTICE: {
    name: 'Chief Justice Meera Joshi',
    role: 'Chief Justice',
    id: 'CHIEF_JUSTICE',
    style: 'analytical',
  },
  JUSTICE_SEN: {
    name: 'Justice Arjun Sen',
    role: 'Senior Judge',
    id: 'JUSTICE_SEN',
    style: 'pragmatic',
  },
  JUSTICE_RAO: {
    name: 'Justice Kavita Rao',
    role: 'Judge',
    id: 'JUSTICE_RAO',
    style: 'sympathetic',
  },
};

// Article 14 - Equality Before Law responses
const ARTICLE_14_RESPONSES = {
  CHIEF_JUSTICE: {
    petitioner: [
      'Counsel, you invoke the doctrine of arbitrariness. Can you clarify what rational basis the state claims for this classification? In E.P. Royappa, we established that arbitrariness is fatal to equality. How does your submission account for that precedent?',
      'The bench is concerned about the reasonable classification test. You must establish three elements: a rational basis, a valid legislative objective, and substantial nexus between classification and objective. Have you sufficiently demonstrated all three?',
      'Learned counsel, does the respondent have legitimate regulatory concerns here? We must balance individual rights with collective welfare. Can you explain how uniform safety standards would not achieve the state\'s stated objectives?',
      'Your argument on substantive equality is intriguing. However, in Anwar Ali Sarkar, we held that even reasonable restrictions must be narrowly tailored. How does this policy meet that standard?',
      'The petitioner relies heavily on the right to livelihood. Under Olga Tellis, we established that livelihood restrictions require strict scrutiny. But does informal sector activity inherently create regulatory gaps that justify differentiation?',
    ],
    respondent: [
      'Counsel for the respondent, the state bears a heavy burden in defending classification. What evidence do you present for your claim that mobile vendors pose distinct safety risks? The bench requires concrete data, not assumptions.',
      'You argue administrative necessity. But in Royappa, we rejected vague administrative concerns. Can you identify precisely which regulations mobile vendors cannot comply with that fixed shops can?',
      'The respondent emphasizes traffic safety. Yet the petitioner argues uniform standards could apply equally. How is a blanket time restriction on mobile vendors more proportionate than equipment-based safety standards?',
      'Counsel, you defend the differential licensing regime. But the bench finds troubling the implicit assumption that informal traders are inherently non-compliant. Isn\'t that itself a form of stereotyping that Article 14 forbids?',
      'Help the bench understand the nexus between fixed location and regulatory compliance. Cannot safety standards be uniformly enforced through inspection and penalties rather than prohibitive classification?',
    ],
  },
  JUSTICE_SEN: {
    petitioner: [
      'Counsel, I appreciate your focus on the practical impact. Mobile selling is often the only livelihood option for marginal workers. Does the state provide any alternative livelihood support before imposing these restrictions?',
      'The proportionality analysis is crucial. Here, the fixed shop requirement creates substantial barriers to market entry. Is that burden truly necessary, or are there less restrictive means of achieving safety?',
      'You argue for substantive equality. In the informal sector, formal compliance requirements themselves become discriminatory. How does your argument account for the structural inequality these vendors face?',
      'The bench notes the policy disproportionately affects the economically weaker sections. Under Article 14, when a law affects fundamental rights like livelihood, shouldn\'t the scrutiny be heightened?',
      'Can you elaborate on how existing jurisprudence on the right to livelihood supports differential treatment in this case? Maneka Gandhi established that restrictions must be least restrictive.',
    ],
    respondent: [
      'Counsel for the respondent, let us examine the burden on vendors. How many mobile vendors in this municipality can actually transition to fixed shops? What are the capital requirements?',
      'You defend the policy as administrative necessity. But isn\'t administration the state\'s responsibility? Why should citizens bear the burden of administrative convenience through restricted rights?',
      'The bench is troubled by the temporal restrictions on mobile vendors. What safety concern justifies limiting trading hours when the same activity is permitted in fixed shops?',
      'Counsel, does the respondent acknowledge that differential regulation inherently creates inequality? If so, how does the state justify this based on legitimate objectives?',
      'If safety is the genuine concern, why not uniform inspections and penalties for both mobile and fixed vendors? Isn\'t the blanket restriction on mobile activity an over-inclusive measure?',
    ],
  },
  JUSTICE_RAO: {
    petitioner: [
      'The bench appreciates your emphasis on the equality principle. Article 14 requires the state to treat similarly situated persons similarly. Are mobile vendors and fixed shop owners truly in comparable positions?',
      'You argue the policy lacks rational basis. The bench agrees that classifications must be rationally connected to legitimate objectives. Can you further develop this argumentation regarding safety standards?',
      'The petitioner\'s reliance on substantive equality is noteworthy. How does this differ from formal equality, and why should informal traders receive substantive protection in this context?',
      'Counsel, you challenge the nexus between fixed location and compliance. Let us assume the state\'s safety concerns are genuine—would you concede that some differentiation might be justified?',
      'The bench is interested in how our precedents on the right to livelihood apply here. Can you distinguish this case from situations where we upheld occupational regulations?',
    ],
    respondent: [
      'Counsel for the respondent, the bench understands the state\'s concern for public order. However, Article 14 requires that reasonable classification not be arbitrary. Have you established a rational nexus between fixed location and public safety?',
      'You mention compliance burdens on mobile vendors. But does the respondent acknowledge that the policy creates differential impact? If so, is that differential impact justified by the state objective?',
      'The state argues for administrative efficiency. Yet efficiency of administration is not a legitimate basis for classifying citizens under Article 14 jurisprudence. Can the respondent offer another justification?',
      'Counsel, assuming the state\'s safety objectives are valid, are there less restrictive alternatives that would achieve the same ends without restricting livelihood?',
      'The bench notes your argument on regulatory compliance. But have you presented evidence that mobile vendors actually pose greater safety risks than fixed establishments? Assertions are insufficient.',
    ],
  },
};

// Article 19 - Free Speech & Assembly responses
const ARTICLE_19_RESPONSES = {
  CHIEF_JUSTICE: {
    petitioner: [
      'Learned counsel, you challenge the restriction under Article 19(1)(a) and 19(1)(b). The bench notes the order\'s geographic scope—5 kilometers. Can you demonstrate this is not narrowly tailored to address the stated objective?',
      'The petitioner emphasizes vagueness. In Shreya Singhal, we established that speech restrictions must be precise. Does the respondent\'s notification provide clear standards for what assembly is permitted within the restricted zone?',
      'You argue there are less restrictive alternatives. The bench agrees that Article 19(2) requires reasonable restrictions. Have you identified specific alternative measures the state could employ?',
      'Counsel, peaceful assembly is indeed central to constitutional democracy. But the state claims public safety concerns. Can you distinguish between valid state interests and suppression of dissent?',
      'The notification\'s temporal scope is also relevant. Is the blanket restriction on the full festival period proportionate, or could the state narrow it to specific critical hours?',
    ],
    respondent: [
      'Counsel for the respondent, Article 19(2) permits reasonable restrictions. But the bench requires that such restrictions be necessary. What evidence justifies this 5-kilometer prohibition?',
      'You defend based on public order. Yet we held in Indian Express that public order concerns must be specific, not speculative. Can you present concrete intelligence regarding potential disruptions?',
      'The state argues uninterrupted celebrations are essential. But is suppression of political speech the proper mechanism? Couldn\'t the state ensure security through intelligence and police deployment?',
      'Counsel, the breadth of the restriction concerns the bench. Does the respondent acknowledge that some forms of assembly pose minimal public order risk?',
      'Your notification lacks procedural safeguards. Were organizations given opportunity to apply for exemptions based on the peaceful nature of their intended assembly?',
    ],
  },
  JUSTICE_SEN: {
    petitioner: [
      'The bench understands the complexity. Citizens have a fundamental right to express grievances about state action. How does the respondent justify wholesale suppression of this right?',
      'You argue democratic rights must be protected even during public celebrations. The festival\'s success does not require silencing dissent. Can the state not secure the venue through means less restrictive than assembly bans?',
      'The proportionality principle is at stake. Here, the state imposes restrictions affecting thousands to prevent hypothetical disruptions. Is that truly proportionate?',
      'Counsel, the notification\'s overbreadth is concerning. Does it catch peaceful assemblies seeking judicial review or media presence? Such ancillary activities shouldn\'t be prohibited.',
      'What safeguards exist for citizens who wish to petition the government during this period? Complete prohibition seems incompatible with democratic accountability.',
    ],
    respondent: [
      'Counsel for the respondent, the bench acknowledges public safety is legitimate. But we must examine whether this method is truly least restrictive. Have alternatives been explored?',
      'You cite crowd management concerns. Yet the state possesses intelligence agencies and law enforcement. Shouldn\'t the burden be on the state to manage crowds through professional means rather than restricting rights?',
      'The respondent\'s notification lacks temporal precision. Could the restriction be limited to specific hours—say, during the procession itself—rather than the entire festival period?',
      'Counsel, suppose a group wishes to hold peaceful protest on the festival day itself but away from the main procession route. Does the respondent\'s notification prohibit even this?',
      'The bench is troubled by the absence of individual assessment. Each assembly request should be evaluated on merits. A blanket ban suggests administrative laziness rather than genuine safety concern.',
    ],
  },
  JUSTICE_RAO: {
    petitioner: [
      'The bench appreciates the petitioner\'s emphasis on democratic values. Article 19 protections are fundamental. Can you elaborate on the impact this restriction has on particular communities or causes?',
      'You argue the state has less restrictive alternatives. The bench agrees. Can you detail specific measures—such as designated protest zones, security screening, or time-limited permits—that would balance both interests?',
      'The petitioner invokes Shreya Singhal on precision. Does the respondent\'s notification provide any criteria by which citizens could predict what assemblies are allowed versus prohibited?',
      'Counsel, your point on procedural fairness is important. Has the respondent provided any mechanism for seeking exemptions or clarifications? The absence of such process is troubling.',
      'The temporal scope of the notification also concerns the bench. Can peaceful assembly be restricted indefinitely, or must there be a sunset provision?',
    ],
    respondent: [
      'Counsel for the respondent, the bench understands the state\'s desire for uninterrupted celebrations. But Article 19(2) imposes constraints. What makes this specific 5-kilometer radius necessary and not overbroad?',
      'You cite public order concerns. The bench agrees these are legitimate. However, can the respondent articulate specific, intelligence-based concerns rather than generalized crowd management fears?',
      'The notification\'s lack of specificity troubles the bench. Does the state not recognize that uncertainty about permitted assemblies itself chills speech? How is that constitutional?',
      'Counsel, has the respondent considered a tiered approach—permitting small, peaceful assemblies while restricting large gatherings? Such targeting seems more proportionate.',
      'The bench is interested in the notification\'s aftermath. Will these restrictions remain in place indefinitely, or will they be reviewed and revoked post-festival?',
    ],
  },
};

// Article 21 - Life and Personal Liberty / Privacy responses
const ARTICLE_21_RESPONSES = {
  CHIEF_JUSTICE: {
    petitioner: [
      'Learned counsel, the bench recognizes that privacy is inherent in Article 21 as established in Puthaswamy. Data retention implicates this fundamental right. Does the directive employ reasonable safeguards proportionate to its objectives?',
      'You challenge the retention period. What is the justification for indefinite retention of metadata? In Puthaswamy, we established that restrictions on privacy must be reasonable, limited in scope, and proportionate.',
      'The petitioner argues chilling effects on lawful conduct. If citizens know their digital activity is retained indefinitely, does that not discourage exercise of constitutional rights?',
      'Counsel, you invoke the principle of necessity. But has the state demonstrated that metadata retention is necessary, or are there less invasive mechanisms for addressing its security concerns?',
      'The bench notes the directive\'s scope—it captures all digital metadata. Is such blanket collection proportionate, or should the state employ targeted collection based on specific suspicions?',
    ],
    respondent: [
      'Counsel for the respondent, the bench acknowledges national security is a legitimate state objective. But Article 21 protections cannot be entirely suspended. What safeguards govern access to retained data?',
      'You argue metadata retention is essential for intelligence gathering. The bench agrees investigation requires tools. But why is indefinite retention necessary? Could shorter retention periods serve the same objectives?',
      'The respondent must explain how the directive complies with Puthaswamy\'s four-factor test. Is the measure necessary? Least restrictive? Does it have appropriate safeguards?',
      'Counsel, who has access to retained metadata—only designated security agencies or broader government entities? Without clear specifications, the power to retain becomes the power to abuse.',
      'The bench is concerned about the absence of judicial oversight. Should citizens or their advocates have recourse when metadata is accessed? Current provisions seem inadequate.',
    ],
  },
  JUSTICE_SEN: {
    petitioner: [
      'The bench understands privacy is not absolute. But the directive\'s breadth troubles the bench. Can we not require the state to demonstrate why each category of metadata is essential?',
      'Counsel, you emphasize the vulnerable populations most affected. Marginalized communities may fear their digital footprint. Doesn\'t this perpetuate existing inequalities?',
      'The retention creates permanent vulnerability. Even if an individual is never suspected, their data is stored indefinitely. Is that burden justified by the state\'s security interest?',
      'You argue for alternative measures—targeted collection, shorter retention, judicial authorization for access. These seem to achieve the state\'s objectives while respecting privacy. Why has the respondent not adopted them?',
      'The bench notes empirical research suggesting metadata retention has limited effectiveness in preventing terrorism. Has the state commissioned such studies?',
    ],
    respondent: [
      'Counsel for the respondent, the bench acknowledges terrorism is a serious concern. But surveillance is a powerful tool that can be abused. What prevents function creep—using metadata retention for ordinary criminal investigation?',
      'You claim metadata retention is standard practice internationally. But the bench\'s role is to ensure Indian law respects our constitutional values. International practice is not determinative.',
      'The respondent argues technical necessity. But technology evolves rapidly. Should the directive not include periodic reviews to ensure measures remain necessary?',
      'Counsel, has the state assessed the psychological impact of mass surveillance on freedom and dignity? These are Article 21 interests.',
      'The absence of judicial authorization troubles the bench. Even law enforcement surveillance normally requires warrants. Why should data retention differ?',
    ],
  },
  JUSTICE_RAO: {
    petitioner: [
      'The bench appreciates the petitioner\'s nuanced approach. Privacy is not absolute, but restrictions must meet stringent requirements. Can you elaborate on how the directive fails the proportionality test?',
      'You argue the directive lacks necessity—less restrictive alternatives exist. The bench agrees that when fundamental rights are implicated, the state must demonstrate the chosen measure is necessary and least restrictive.',
      'Counsel, your point on informed consent is important. Are citizens even aware of the metadata retention? If not, how can a secret surveillance program be constitutional?',
      'The petitioner invokes dignity. Data about our digital lives—our searches, communications, locations—reveals intimate aspects of personhood. How does indefinite retention protect human dignity?',
      'Your argument on the absence of oversight is compelling. Without judicial review, administrative review, or citizen remedies, does the directive not amount to unreviewable state power?',
    ],
    respondent: [
      'Counsel for the respondent, the bench understands national security concerns. But Article 21 is not suspended during security challenges. What specific safeguards ensure compliance with Puthaswamy?',
      'You cite government interests in preventing terrorism and organized crime. The bench agrees these are legitimate. But does the respondent provide evidence that metadata retention actually prevents such crimes?',
      'The directive\'s scope concerns the bench. Must the state retain all metadata, or could it limit retention to data matching specific investigative criteria?',
      'Counsel, the retention period is indefinite. Can the respondent justify indefinite storage? Could shorter periods—say 2-3 years—serve equivalent objectives?',
      'The bench notes an absence of regular review or sunset provisions. Should such powerful surveillance measures not be subject to periodic reassessment?',
    ],
  },
};

// Contextual follow-up questions based on transcript
const CONTEXTUAL_FOLLOW_UPS = {
  petitioner: {
    challenging: [
      'That is an interesting point, but it appears inconsistent with your earlier assertion that... Could you clarify this apparent contradiction?',
      'Counsel, the bench finds your argument on this point somewhat speculative. Do you have precedential support for this claim?',
      'Your submission assumes the state has legitimate concerns, but haven\'t you elsewhere argued the underlying objective is pretextual? Please reconcile.',
      'The bench notes the respondent\'s counterargument. How does your position address their concern?',
      'Counsel, you have raised an important issue. But does the existing jurisprudence actually support your interpretation?',
    ],
    reinforcing: [
      'Your argument on this point is well-taken. Can you extend it to address the respondent\'s potential counterargument?',
      'The bench finds merit in your position. Does this reasoning apply beyond the immediate facts to other similar situations?',
      'Counsel, you have made a compelling case on this aspect. Does your argument also address derivative concerns, such as impact on vulnerable populations?',
      'The bench appreciates the clarity of your submission on this point. Can you connect it to your broader theory of the case?',
      'Your point is well-established in precedent. But how does it apply specifically to the facts of this case?',
    ],
  },
  respondent: {
    challenging: [
      'Counsel, you argue necessity. But the petitioner contends less restrictive alternatives exist. How do you respond?',
      'Your claim about state interest is noted. The bench requires concrete evidence, not assumptions. What data supports this?',
      'The respondent relies on administrative efficiency. But is administrative convenience a legitimate basis for restricting constitutional rights?',
      'You cite public order concerns. The bench has held such concerns must be specific, not speculative. What distinguishes this case?',
      'Counsel, your position appears to conflate possibility with necessity. Because something could pose a risk does not justify restricting rights.',
    ],
    reinforcing: [
      'The respondent\'s point on legitimate state interest is well-taken. Does the petitioner\'s proposed alternative actually address this concern?',
      'Your argument on the necessity of the measure is compelling. Can you address the proportionality concern the petitioner raises?',
      'Counsel, you have raised an important point about the practical challenges of enforcement. How does this shape your constitutional argument?',
      'The bench appreciates the respondent\'s acknowledgment of rights while asserting legitimate interests. Can you further develop this balanced approach?',
      'Your submission on the factual context is relevant. Does this context support a finding that the measure is tailored?',
    ],
  },
};

export function selectJudgeResponses(
  mootId: string,
  article: MootArticle,
  judgeSide: JudgeSideType
): string[] {
  const judgeResponses =
    article === 'Article 14'
      ? ARTICLE_14_RESPONSES[judgeSide]
      : article === 'Article 19'
      ? ARTICLE_19_RESPONSES[judgeSide]
      : article === 'Article 21'
      ? ARTICLE_21_RESPONSES[judgeSide]
      : undefined;

  if (!judgeResponses) {
    return [];
  }

  return [...judgeResponses.petitioner, ...judgeResponses.respondent];
}

export function getContextualResponse(
  responses: string[],
  selectedSide: MootSide,
  transcript: TranscriptEntry[],
  studentArgument: string
): string {
  // If we have transcripts, use contextual follow-ups sometimes
  if (transcript.length > 2 && Math.random() > 0.4) {
    const sideKey = selectedSide.toLowerCase() as 'petitioner' | 'respondent';
    const followUps =
      CONTEXTUAL_FOLLOW_UPS[sideKey][
        sideKey === 'petitioner' && Math.random() > 0.5 ? 'challenging' : 'reinforcing'
      ];
    return followUps[Math.floor(Math.random() * followUps.length)];
  }

  // Otherwise, return a regular response
  return responses[Math.floor(Math.random() * responses.length)];
}

export function getRandomJudgeId(): JudgeSideType {
  const judges: JudgeSideType[] = ['CHIEF_JUSTICE', 'JUSTICE_SEN', 'JUSTICE_RAO'];
  return judges[Math.floor(Math.random() * judges.length)];
}

export function rotateJudgeId(currentJudgeId: JudgeSideType | null): JudgeSideType {
  const judges: JudgeSideType[] = ['CHIEF_JUSTICE', 'JUSTICE_SEN', 'JUSTICE_RAO'];
  if (!currentJudgeId || !judges.includes(currentJudgeId)) {
    return getRandomJudgeId();
  }
  
  // Rotate to next judge in sequence
  const currentIndex = judges.indexOf(currentJudgeId);
  return judges[(currentIndex + 1) % judges.length];
}
