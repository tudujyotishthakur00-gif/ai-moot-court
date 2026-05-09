/**
 * Legal Semantic Processor
 * Processes legal semantics and builds semantic litigation mapping
 * Extracts legal concepts, relationships, and contextual meaning from case materials
 */

import type { FramedLegalIssue, LitigationDispute, IssueAnalysisInput } from './types';

/**
 * Represents a semantic legal concept
 */
export interface LegalConcept {
  id: string;
  term: string;
  category: 'right' | 'duty' | 'remedy' | 'procedure' | 'entity' | 'document' | 'condition';
  definition: string;
  relatedConcepts: string[];
  frequency: number;
  contextualMeaning: string;
}

/**
 * Represents a semantic relationship between concepts
 */
export interface SemanticRelation {
  sourceConcept: string;
  targetConcept: string;
  relationType:
    | 'causes'
    | 'requires'
    | 'contradicts'
    | 'implies'
    | 'excludes'
    | 'modifies'
    | 'depends_on';
  strength: number; // 0-1
  supportingText: string[];
}

/**
 * Represents a litigation semantics map
 */
export interface LitigationSemanticsMap {
  caseId: string;
  concepts: LegalConcept[];
  relations: SemanticRelation[];
  conceptClusters: ConceptCluster[];
  semanticCompletion: number; // 0-1: how complete is the semantic model
}

/**
 * Groups semantically related concepts
 */
export interface ConceptCluster {
  id: string;
  name: string;
  concepts: string[];
  clusterType:
    | 'rights_and_duties'
    | 'factual_elements'
    | 'remedies'
    | 'procedures'
    | 'temporal_elements'
    | 'parties_and_entities';
  coreness: number; // 0-1: how central to the case
}

/**
 * LegalSemanticProcessor: Analyzes legal semantics and builds semantic maps
 */
export class LegalSemanticProcessor {
  private caseId: string;
  private concepts: Map<string, LegalConcept> = new Map();
  private relations: SemanticRelation[] = [];
  private conceptClusters: ConceptCluster[] = [];

  // Legal knowledge base
  private legalTerms: Set<string> = new Set([
    // Rights and duties
    'right',
    'duty',
    'obligation',
    'liability',
    'immunity',
    'privilege',
    'standing',
    'capacity',
    // Procedural
    'jurisdiction',
    'venue',
    'service',
    'notice',
    'evidence',
    'discovery',
    'admissibility',
    'burden of proof',
    // Substantive
    'contract',
    'tort',
    'property',
    'constitutional',
    'statutory',
    'common law',
    // Remedies
    'damages',
    'injunction',
    'specific performance',
    'restitution',
    'declaration',
    // Temporal/conditional
    'condition precedent',
    'condition subsequent',
    'time period',
    'deadline',
    'statute of limitations',
  ]);

  private relationPatterns: Map<RegExp, SemanticRelation['relationType']> = new Map([
    [/causes?|leads to|results in|results from/i, 'causes'],
    [/requires?|necessitates|needs|prerequisite|prerequisite/i, 'requires'],
    [/contradicts?|conflicts?|inconsistent|mutually exclusive/i, 'contradicts'],
    [/implies?|suggests|entails|follows from/i, 'implies'],
    [/excludes?|precludes|prevents|bars/i, 'excludes'],
    [/modifies?|amends?|supersedes?|replaces/i, 'modifies'],
    [/depends on|contingent|subject to|conditional/i, 'depends_on'],
  ]);

  constructor(caseId: string) {
    this.caseId = caseId;
  }

  /**
   * Process case materials and extract semantic map
   */
  async processCaseSemantics(input: IssueAnalysisInput): Promise<LitigationSemanticsMap> {
    // Extract legal concepts from all case materials
    await this.extractConceptsFromInput(input);

    // Build semantic relationships
    this.buildSemanticRelations(input);

    // Cluster related concepts
    this.clusterConcepts();

    // Calculate semantic completion
    const semanticCompletion = this.calculateSemanticCompletion();

    return {
      caseId: this.caseId,
      concepts: Array.from(this.concepts.values()),
      relations: this.relations,
      conceptClusters: this.conceptClusters,
      semanticCompletion,
    };
  }

  /**
   * Extract legal concepts from case input
   */
  private async extractConceptsFromInput(input: IssueAnalysisInput): Promise<void> {
    const textSources = [
      input.description,
      ...input.facts,
      ...input.claimsAndDefenses,
      ...input.precedents,
    ];

    const allText = textSources.join('\n');

    // Extract explicit legal terms
    this.extractExplicitTerms(allText);

    // Extract implicit concepts from factual description
    this.extractImplicitConcepts(input.facts);

    // Extract from claims and defenses
    this.extractFromClaimsDefenses(input.claimsAndDefenses);

    // Extract from precedents
    this.extractFromPrecedents(input.precedents);
  }

  /**
   * Extract explicit legal terminology
   */
  private extractExplicitTerms(text: string): void {
    const lowerText = text.toLowerCase();

    // Single terms
    this.legalTerms.forEach((term) => {
      if (lowerText.includes(term)) {
        const count = (lowerText.match(new RegExp(term, 'g')) || []).length;
        this.addConcept({
          id: `concept-${term.replace(/\s+/g, '-')}`,
          term,
          category: this.categorizeTerm(term),
          definition: this.getTermDefinition(term),
          relatedConcepts: [],
          frequency: count,
          contextualMeaning: this.extractContextualMeaning(term, text),
        });
      }
    });

    // Multi-word phrases
    const phrases = this.extractLegalPhrases(text);
    phrases.forEach((phrase) => {
      this.addConcept({
        id: `concept-${phrase.replace(/\s+/g, '-')}`,
        term: phrase,
        category: this.categorizeTerm(phrase),
        definition: this.getTermDefinition(phrase),
        relatedConcepts: [],
        frequency: 1,
        contextualMeaning: this.extractContextualMeaning(phrase, text),
      });
    });
  }

  /**
   * Extract implicit concepts from factual statements
   */
  private extractImplicitConcepts(facts: string[]): void {
    facts.forEach((fact, idx) => {
      // Extract actors/entities
      const entities = this.extractEntities(fact);
      entities.forEach((entity) => {
        this.addConcept({
          id: `entity-${idx}-${entity.replace(/\s+/g, '-')}`,
          term: entity,
          category: 'entity',
          definition: `Party or entity mentioned in case facts`,
          relatedConcepts: [],
          frequency: 1,
          contextualMeaning: fact,
        });
      });

      // Extract temporal elements
      const temporalElements = this.extractTemporalElements(fact);
      temporalElements.forEach((temp) => {
        this.addConcept({
          id: `temporal-${idx}-${temp.replace(/\s+/g, '-')}`,
          term: temp,
          category: 'condition',
          definition: `Temporal element in case`,
          relatedConcepts: [],
          frequency: 1,
          contextualMeaning: fact,
        });
      });
    });
  }

  /**
   * Extract concepts from claims and defenses
   */
  private extractFromClaimsDefenses(claimsDefenses: string[]): void {
    claimsDefenses.forEach((claim, idx) => {
      // Identify if it's a claim or defense
      const isClaim = /claim|demand|allegation|seek/i.test(claim);
      const isDefense = /defense|deny|challenge|refute/i.test(claim);

      // Extract the core assertion
      const assertion = this.extractAssertion(claim);
      if (assertion) {
        this.addConcept({
          id: `assertion-${idx}`,
          term: assertion,
          category: isClaim ? 'right' : 'duty',
          definition: `Legal ${isClaim ? 'claim' : 'defense'}`,
          relatedConcepts: [],
          frequency: 1,
          contextualMeaning: claim,
        });
      }
    });
  }

  /**
   * Extract concepts from precedents
   */
  private extractFromPrecedents(precedents: string[]): void {
    precedents.forEach((precedent, idx) => {
      // Extract the legal principle
      const principle = this.extractPrinciple(precedent);
      if (principle) {
        this.addConcept({
          id: `precedent-${idx}`,
          term: principle,
          category: 'right',
          definition: `Legal principle from precedent`,
          relatedConcepts: [],
          frequency: 1,
          contextualMeaning: precedent,
        });
      }
    });
  }

  /**
   * Build semantic relationships between concepts
   */
  private buildSemanticRelations(input: IssueAnalysisInput): void {
    const allText = [
      input.description,
      ...input.facts,
      ...input.claimsAndDefenses,
    ].join('\n');

    const conceptArray = Array.from(this.concepts.values());

    // Find relationships between concepts
    for (let i = 0; i < conceptArray.length; i++) {
      for (let j = i + 1; j < conceptArray.length; j++) {
        const concept1 = conceptArray[i];
        const concept2 = conceptArray[j];

        // Find sentences containing both concepts
        const sentences = allText.split(/[.!?]+/);
        const relevantSentences = sentences.filter(
          (s) =>
            s.toLowerCase().includes(concept1.term.toLowerCase()) &&
            s.toLowerCase().includes(concept2.term.toLowerCase())
        );

        if (relevantSentences.length > 0) {
          const relationType = this.determineRelationType(concept1, concept2, relevantSentences);
          const strength = this.calculateRelationStrength(concept1, concept2);

          this.relations.push({
            sourceConcept: concept1.id,
            targetConcept: concept2.id,
            relationType,
            strength,
            supportingText: relevantSentences.slice(0, 2),
          });
        }
      }
    }
  }

  /**
   * Determine the type of relationship between concepts
   */
  private determineRelationType(
    concept1: LegalConcept,
    concept2: LegalConcept,
    sentences: string[]
  ): SemanticRelation['relationType'] {
    const text = sentences.join(' ').toLowerCase();

    for (const [pattern, relationType] of this.relationPatterns.entries()) {
      if (pattern.test(text)) {
        return relationType;
      }
    }

    // Default relationship based on category
    if (concept1.category === 'right' && concept2.category === 'remedy') {
      return 'causes';
    }
    if (concept1.category === 'procedure' && concept2.category === 'right') {
      return 'requires';
    }
    if (concept1.category === 'condition') {
      return 'depends_on';
    }

    return 'implies';
  }

  /**
   * Calculate strength of relationship
   */
  private calculateRelationStrength(concept1: LegalConcept, concept2: LegalConcept): number {
    let strength = 0.5; // Base strength

    // Increase if both are frequent
    strength += Math.min(concept1.frequency, concept2.frequency) * 0.05;

    // Increase if from same category
    if (concept1.category === concept2.category) {
      strength += 0.2;
    }

    // Increase if one is a right and other is a remedy
    if (
      (concept1.category === 'right' && concept2.category === 'remedy') ||
      (concept2.category === 'right' && concept1.category === 'remedy')
    ) {
      strength += 0.15;
    }

    return Math.min(strength, 1);
  }

  /**
   * Cluster related concepts
   */
  private clusterConcepts(): void {
    const clusterMap = new Map<string, string[]>();

    // Define clustering rules
    const clusterRules: Array<{
      type: ConceptCluster['clusterType'];
      categories: LegalConcept['category'][];
      termPatterns: RegExp[];
    }> = [
      {
        type: 'rights_and_duties',
        categories: ['right', 'duty'],
        termPatterns: [/right|duty|obligation|liability/i],
      },
      {
        type: 'factual_elements',
        categories: ['entity', 'condition'],
        termPatterns: [/fact|event|action|occurrence/i],
      },
      {
        type: 'remedies',
        categories: ['remedy'],
        termPatterns: [/dama|injunct|relief|award/i],
      },
      {
        type: 'procedures',
        categories: ['procedure'],
        termPatterns: [
          /procedure|process|hearing|motion|discovery|service|notice/i,
        ],
      },
      {
        type: 'temporal_elements',
        categories: ['condition'],
        termPatterns: [/time|date|period|deadline|term|year/i],
      },
      {
        type: 'parties_and_entities',
        categories: ['entity'],
        termPatterns: [/party|plaintiff|defendant|judge|court|witness/i],
      },
    ];

    // Assign concepts to clusters
    const conceptArray = Array.from(this.concepts.values());

    clusterRules.forEach((rule, idx) => {
      const clusterKey = `${this.caseId}-cluster-${idx}`;
      const conceptsInCluster: string[] = [];

      conceptArray.forEach((concept) => {
        if (rule.categories.includes(concept.category)) {
          conceptsInCluster.push(concept.id);
        } else if (rule.termPatterns.some((p) => p.test(concept.term))) {
          conceptsInCluster.push(concept.id);
        }
      });

      if (conceptsInCluster.length > 0) {
        const coreness = this.calculateClusterCoreness(conceptsInCluster);
        this.conceptClusters.push({
          id: clusterKey,
          name: rule.type.replace(/_/g, ' '),
          concepts: conceptsInCluster,
          clusterType: rule.type,
          coreness,
        });
      }
    });
  }

  /**
   * Calculate cluster coreness (how central to the case)
   */
  private calculateClusterCoreness(conceptIds: string[]): number {
    let totalFrequency = 0;
    let totalRelations = 0;

    conceptIds.forEach((id) => {
      const concept = this.concepts.get(id);
      if (concept) {
        totalFrequency += concept.frequency;
      }

      const relCount = this.relations.filter(
        (r) => r.sourceConcept === id || r.targetConcept === id
      ).length;
      totalRelations += relCount;
    });

    const frequencyScore = Math.min(totalFrequency / (conceptIds.length * 5), 1);
    const relationScore = Math.min(totalRelations / (conceptIds.length * 3), 1);

    return (frequencyScore + relationScore) / 2;
  }

  /**
   * Calculate semantic completion
   * How complete is the semantic model?
   */
  private calculateSemanticCompletion(): number {
    const conceptCount = this.concepts.size;
    const relationCount = this.relations.length;
    const clusterCount = this.conceptClusters.length;

    // Base completion on number of concepts and relations
    const conceptScore = Math.min(conceptCount / 30, 1);
    const relationScore = Math.min(relationCount / 50, 1);
    const clusterScore = Math.min(clusterCount / 6, 1);

    return (conceptScore + relationScore + clusterScore) / 3;
  }

  /**
   * Utility methods for semantic processing
   */
  private extractLegalPhrases(text: string): string[] {
    const phrases: string[] = [];
    const phrasePatterns = [
      /burden of proof/gi,
      /statute of limitations/gi,
      /condition precedent/gi,
      /specific performance/gi,
      /prima facie/gi,
      /res judicata/gi,
      /stare decisis/gi,
      /mens rea/gi,
      /actus reus/gi,
    ];

    phrasePatterns.forEach((pattern) => {
      const matches = text.match(pattern);
      if (matches) {
        phrases.push(...matches.map((m) => m.toLowerCase()));
      }
    });

    return [...new Set(phrases)];
  }

  private extractEntities(text: string): string[] {
    // Simple capitalized word extraction (should be replaced with NLP)
    const matches = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g);
    return matches ? matches.filter((m) => m.length > 3) : [];
  }

  private extractTemporalElements(text: string): string[] {
    const patterns = [
      /\d+\s+(?:days?|weeks?|months?|years?)/gi,
      /(?:before|after|during|until|by)\s+\w+/gi,
      /\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/g,
    ];

    const elements: string[] = [];
    patterns.forEach((pattern) => {
      const matches = text.match(pattern);
      if (matches) {
        elements.push(...matches);
      }
    });

    return [...new Set(elements)];
  }

  private extractAssertion(text: string): string | null {
    // Extract the main verb phrase (simplified)
    const match = text.match(/(?:claim|assert|allege|defend)s?\s+(?:that\s+)?([^.!?]+)/i);
    return match ? match[1].trim() : null;
  }

  private extractPrinciple(text: string): string | null {
    // Extract the principle or rule (simplified)
    const match = text.match(/hold[s]?\s+(?:that\s+)?([^.!?]+)/i);
    return match ? match[1].trim() : null;
  }

  private categorizeTerm(term: string): LegalConcept['category'] {
    const term_lower = term.toLowerCase();

    if (/right|privilege|standing|capacity/i.test(term_lower)) return 'right';
    if (/duty|obligation|liability/i.test(term_lower)) return 'duty';
    if (/dama|injunct|relief|restitution|specific performance/i.test(term_lower))
      return 'remedy';
    if (
      /procedure|process|discovery|motion|service|notice|hearing|filing/i.test(term_lower)
    )
      return 'procedure';
    if (/party|plaintiff|defendant|judge|witness|court|person|entity/i.test(term_lower))
      return 'entity';
    if (
      /document|pleading|motion|complaint|answer|brief|affidavit/i.test(
        term_lower
      )
    )
      return 'document';
    return 'condition';
  }

  private getTermDefinition(term: string): string {
    const definitions: Record<string, string> = {
      jurisdiction: 'Power of court to hear and determine a case',
      venue: 'Proper location or district for legal proceedings',
      evidence: 'Information presented to establish facts',
      discovery: 'Process of obtaining information from opposing party',
      burden_of_proof: 'Obligation to prove allegations',
      damages: 'Monetary compensation for harm',
      injunction: 'Court order to do or refrain from doing something',
      specific_performance: 'Court order to perform a contract as agreed',
      remedy: 'Legal solution or relief granted by court',
      contract: 'Agreement enforceable by law',
      tort: 'Wrongful act causing harm',
      property: 'Rights and interests in things',
      right: 'Legal entitlement or privilege',
      duty: 'Legal or moral obligation',
      liability: 'Legal responsibility for harm',
    };

    const normalized = term.toLowerCase().replace(/\s+/g, '_');
    return definitions[normalized] || `Legal concept related to ${term}`;
  }

  private extractContextualMeaning(term: string, text: string): string {
    // Extract sentence containing the term
    const sentences = text.split(/[.!?]+/);
    const relevantSentence = sentences.find((s) =>
      s.toLowerCase().includes(term.toLowerCase())
    );
    return relevantSentence ? relevantSentence.trim() : '';
  }

  private addConcept(concept: LegalConcept): void {
    if (!this.concepts.has(concept.id)) {
      this.concepts.set(concept.id, concept);
    }
  }

  /**
   * Get the semantics map
   */
  getSemanticsMap(): LitigationSemanticsMap {
    return {
      caseId: this.caseId,
      concepts: Array.from(this.concepts.values()),
      relations: this.relations,
      conceptClusters: this.conceptClusters,
      semanticCompletion: this.calculateSemanticCompletion(),
    };
  }

  /**
   * Enhance issues with semantic information
   */
  enhanceIssuesWithSemantics(issues: FramedLegalIssue[]): FramedLegalIssue[] {
    return issues.map((issue) => {
      // Find related concepts
      const relatedConcepts = this.findRelatedConcepts(issue.title);

      // Update legal precedents from semantic map
      const relevantPrecedents = this.findRelevantPrecedents(relatedConcepts);

      return {
        ...issue,
        legal_precedents: [
          ...issue.legal_precedents,
          ...relevantPrecedents,
        ].filter((v, i, a) => a.indexOf(v) === i), // Deduplicate
      };
    });
  }

  private findRelatedConcepts(issueTerm: string): string[] {
    return Array.from(this.concepts.values())
      .filter((c) => {
        const similarity = this.calculateStringSimilarity(
          issueTerm.toLowerCase(),
          c.term.toLowerCase()
        );
        return similarity > 0.3;
      })
      .map((c) => c.id);
  }

  private findRelevantPrecedents(conceptIds: string[]): string[] {
    const precedents: string[] = [];

    conceptIds.forEach((id) => {
      const concept = this.concepts.get(id);
      if (concept && concept.category === 'right') {
        precedents.push(`Precedent on ${concept.term}`);
      }
    });

    return precedents;
  }

  private calculateStringSimilarity(str1: string, str2: string): number {
    const words1 = new Set(str1.split(/\s+/));
    const words2 = new Set(str2.split(/\s+/));

    const intersection = new Set([...words1].filter((x) => words2.has(x)));
    const union = new Set([...words1, ...words2]);

    return union.size === 0 ? 0 : intersection.size / union.size;
  }
}
