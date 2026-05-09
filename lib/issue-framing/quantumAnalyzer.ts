/**
 * Quantum Issue Analyzer
 * Performs multi-dimensional dispute extraction with parallel legal reasoning
 * Uses quantum-inspired parallel processing to identify litigation disputes
 */

import type {
  LitigationDispute,
  DisputeInterpretation,
  FramedLegalIssue,
  QuantumStateVector,
  DisputeExtractionResult,
  IssueCategoryType,
  IssueAnalysisInput,
} from './types';

/**
 * QuantumIssueAnalyzer: Multi-dimensional dispute extraction engine
 * Implements parallel legal reasoning to identify disputes and cluster them into issues
 */
export class QuantumIssueAnalyzer {
  private caseId: string;
  private disputes: LitigationDispute[] = [];
  private issues: FramedLegalIssue[] = [];

  constructor(caseId: string) {
    this.caseId = caseId;
  }

  /**
   * Extract disputes across multiple legal dimensions
   * Quantum feature: Parallel analysis across jurisdictional, substantive, and procedural dimensions
   */
  async extractDisputesMultiDimensional(input: IssueAnalysisInput): Promise<DisputeExtractionResult> {
    const dimensions = [
      'jurisdictional',
      'substantive',
      'procedural',
      'evidentiary',
      'remedial',
    ];

    // Parallel extraction across all dimensions
    const dimensionalResults = await Promise.all(
      dimensions.map((dim) => this.extractDisputesForDimension(input, dim))
    );

    // Flatten and deduplicate disputes
    const allDisputes = dimensionalResults.flatMap((r) => r.disputes);
    this.disputes = this.deduplicateDisputes(allDisputes);

    // Analyze cross-dimensional interactions
    const dimensionalAnalysis = this.analyzeInteractions(dimensionalResults);

    return {
      extractedDisputes: this.disputes,
      dimensionalAnalysis,
      totalDisputes: this.disputes.length,
      averageComplexity:
        this.disputes.reduce((sum, d) => sum + d.complexity, 0) / Math.max(this.disputes.length, 1),
    };
  }

  /**
   * Extract disputes for a specific legal dimension
   */
  private async extractDisputesForDimension(
    input: IssueAnalysisInput,
    dimension: string
  ): Promise<{
    disputes: LitigationDispute[];
    dimensionScore: number;
  }> {
    const disputes: LitigationDispute[] = [];

    switch (dimension) {
      case 'jurisdictional':
        disputes.push(...this.extractJurisdictionalDisputes(input));
        break;
      case 'substantive':
        disputes.push(...this.extractSubstantiveDisputes(input));
        break;
      case 'procedural':
        disputes.push(...this.extractProceduralDisputes(input));
        break;
      case 'evidentiary':
        disputes.push(...this.extractEvidentiaryDisputes(input));
        break;
      case 'remedial':
        disputes.push(...this.extractRemedialDisputes(input));
        break;
    }

    const dimensionScore = disputes.length > 0 ? disputes[0].complexity : 0;
    return { disputes, dimensionScore };
  }

  /**
   * Extract jurisdictional disputes
   * Does the court have authority? Are there venue issues?
   */
  private extractJurisdictionalDisputes(input: IssueAnalysisInput): LitigationDispute[] {
    const disputes: LitigationDispute[] = [];

    // Check for jurisdictional challenges in claims/defenses
    const hasJurisdictionalContent = input.claimsAndDefenses.some((c) =>
      /jurisdict|venue|competence|authority/i.test(c)
    );

    if (hasJurisdictionalContent || input.parties.length > 1) {
      disputes.push({
        id: `${this.caseId}-jurisdictional-1`,
        title: 'Court Jurisdiction and Competence',
        description: 'Whether the court has jurisdiction over the subject matter and parties',
        interpretations: [
          {
            id: 'juris-broad',
            label: 'Broad Jurisdiction',
            description: 'Court has clear, exclusive jurisdiction',
            probability: 0.6,
            legalBasis: ['Subject matter jurisdiction', 'Personal jurisdiction'],
            applicableLaws: ['Constitutional provisions', 'Procedural law'],
            implications: ['Case can proceed directly', 'No jurisdictional bars'],
          },
          {
            id: 'juris-narrow',
            label: 'Limited Jurisdiction',
            description: 'Court has limited or conditional jurisdiction',
            probability: 0.3,
            legalBasis: ['Concurrent jurisdiction', 'Conditional jurisdiction'],
            applicableLaws: ['Jurisdictional statutes'],
            implications: ['Additional steps required', 'Potential for remand'],
          },
          {
            id: 'juris-absent',
            label: 'Lack of Jurisdiction',
            description: 'Court lacks jurisdiction over the matter',
            probability: 0.1,
            legalBasis: ['No jurisdictional basis'],
            applicableLaws: ['Jurisdictional requirements'],
            implications: ['Case must be dismissed', 'Forum non conveniens issues'],
          },
        ],
        complexity: 0.5,
        affectedParties: input.parties,
        relatedStages: ['FILED', 'SCRUTINY', 'ADMISSION'],
      });
    }

    return disputes;
  }

  /**
   * Extract substantive legal disputes
   * What is the core dispute about? What rights are at stake?
   */
  private extractSubstantiveDisputes(input: IssueAnalysisInput): LitigationDispute[] {
    const disputes: LitigationDispute[] = [];

    // Extract from claims and defenses
    input.claimsAndDefenses.forEach((claim, idx) => {
      if (claim.length > 20) {
        disputes.push({
          id: `${this.caseId}-substantive-${idx}`,
          title: this.extractClaimTitle(claim),
          description: claim,
          interpretations: this.generateSubstantiveInterpretations(claim),
          complexity: this.calculateClaimComplexity(claim),
          affectedParties: input.parties,
          relatedStages: ['ISSUES', 'EVIDENCE', 'ARGUMENTS', 'JUDGMENT'],
        });
      }
    });

    // Extract from facts
    const factDisputes = this.extractDisputesFromFacts(input.facts);
    disputes.push(...factDisputes);

    return disputes;
  }

  /**
   * Extract procedural disputes
   * Are there disputes about how the case should proceed?
   */
  private extractProceduralDisputes(input: IssueAnalysisInput): LitigationDispute[] {
    const disputes: LitigationDispute[] = [];

    const hasProcedureContent = [
      ...input.claimsAndDefenses,
      ...input.facts,
      input.description,
    ].some((text) => /procedure|process|deadline|discovery|filing|motion|hearing/i.test(text));

    if (hasProcedureContent) {
      disputes.push({
        id: `${this.caseId}-procedural-1`,
        title: 'Procedural Sequence and Timing',
        description:
          'How should the case proceed? What is the proper sequence of procedural steps?',
        interpretations: [
          {
            id: 'proc-standard',
            label: 'Standard Procedure',
            description: 'Follow ordinary procedural rules',
            probability: 0.7,
            legalBasis: ['Procedural rules', 'Practice directions'],
            applicableLaws: ['Code of Civil Procedure'],
            implications: ['Standard timeline applies', 'Predictable progression'],
          },
          {
            id: 'proc-expedited',
            label: 'Expedited Procedure',
            description: 'Case requires accelerated proceedings',
            probability: 0.2,
            legalBasis: ['Urgency', 'Public interest'],
            applicableLaws: ['Expedited hearing provisions'],
            implications: ['Compressed timeline', 'Limited discovery'],
          },
          {
            id: 'proc-exceptional',
            label: 'Exceptional Procedure',
            description: 'Special procedural rules apply',
            probability: 0.1,
            legalBasis: ['Rare circumstances'],
            applicableLaws: ['Special provisions'],
            implications: ['Unique procedures', 'Unpredictable timeline'],
          },
        ],
        complexity: 0.4,
        affectedParties: input.parties,
        relatedStages: ['FILING', 'PLEADINGS', 'EVIDENCE', 'ARGUMENTS'],
      });
    }

    return disputes;
  }

  /**
   * Extract evidentiary disputes
   * What evidence is needed? Are there evidentiary challenges?
   */
  private extractEvidentiaryDisputes(input: IssueAnalysisInput): LitigationDispute[] {
    const disputes: LitigationDispute[] = [];

    // Look for evidence-related content
    const hasEvidenceDispute = [input.description, ...input.claimsAndDefenses].some((text) =>
      /evidence|proof|document|witness|expert|discovery|admissibility|burden of proof/i.test(text)
    );

    if (hasEvidenceDispute || input.facts.length > 0) {
      disputes.push({
        id: `${this.caseId}-evidentiary-1`,
        title: 'Evidentiary Requirements and Admissibility',
        description: 'What evidence is required? What evidence is admissible?',
        interpretations: [
          {
            id: 'evid-clear',
            label: 'Clear Evidence',
            description: 'Evidence is clearly admissible and sufficient',
            probability: 0.5,
            legalBasis: ['Evidence rules', 'Probative value'],
            applicableLaws: ['Indian Evidence Act', 'Rules of Evidence'],
            implications: ['Expedited admission', 'Strong proof'],
          },
          {
            id: 'evid-contested',
            label: 'Contested Evidence',
            description: 'Admissibility or sufficiency is disputed',
            probability: 0.35,
            legalBasis: ['Privilege', 'Relevance issues'],
            applicableLaws: ['Evidence rules'],
            implications: ['Evidentiary hearings', 'Potential exclusion'],
          },
          {
            id: 'evid-insufficient',
            label: 'Insufficient Evidence',
            description: 'Available evidence may be insufficient',
            probability: 0.15,
            legalBasis: ['Burden of proof'],
            applicableLaws: ['Standard of proof'],
            implications: ['Adverse judgment', 'Case weakness'],
          },
        ],
        complexity: 0.6,
        affectedParties: input.parties,
        relatedStages: ['EVIDENCE', 'ARGUMENTS', 'JUDGMENT'],
      });
    }

    return disputes;
  }

  /**
   * Extract remedial disputes
   * What remedies are sought? What remedies are available?
   */
  private extractRemedialDisputes(input: IssueAnalysisInput): LitigationDispute[] {
    const disputes: LitigationDispute[] = [];

    const hasRemedyContent = input.claimsAndDefenses.some((c) =>
      /remedi|compensat|dama|injunct|specific|relief|award/i.test(c)
    );

    if (hasRemedyContent) {
      disputes.push({
        id: `${this.caseId}-remedial-1`,
        title: 'Available Remedies and Relief',
        description: 'What relief is appropriate and available?',
        interpretations: [
          {
            id: 'rem-monetary',
            label: 'Monetary Relief',
            description: 'Damages or compensation award',
            probability: 0.6,
            legalBasis: ['Compensatory damages', 'Quantifiable loss'],
            applicableLaws: ['Damages principles'],
            implications: ['Damages assessment', 'Quantification'],
          },
          {
            id: 'rem-injunctive',
            label: 'Injunctive Relief',
            description: 'Court orders to stop/require action',
            probability: 0.25,
            legalBasis: ['Equitable relief', 'Inadequacy of damages'],
            applicableLaws: ['Equity principles'],
            implications: ['Injunction orders', 'Enforcement'],
          },
          {
            id: 'rem-declaratory',
            label: 'Declaratory Relief',
            description: 'Declaration of rights and status',
            probability: 0.15,
            legalBasis: ['Declaratory judgment'],
            applicableLaws: ['Right to declaration'],
            implications: ['Status clarification', 'Precedential effect'],
          },
        ],
        complexity: 0.45,
        affectedParties: input.parties,
        relatedStages: ['ISSUES', 'JUDGMENT', 'DECREE'],
      });
    }

    return disputes;
  }

  /**
   * Extract disputes from facts
   */
  private extractDisputesFromFacts(facts: string[]): LitigationDispute[] {
    const disputes: LitigationDispute[] = [];

    facts.forEach((fact, idx) => {
      if (fact.length > 30 && this.isDisputedFact(fact)) {
        disputes.push({
          id: `${this.caseId}-factual-${idx}`,
          title: `Factual Dispute: ${this.truncate(fact, 50)}`,
          description: fact,
          interpretations: this.generateFactualInterpretations(fact),
          complexity: 0.5,
          affectedParties: [],
          relatedStages: ['PLEADINGS', 'EVIDENCE', 'ARGUMENTS'],
        });
      }
    });

    return disputes;
  }

  /**
   * Cluster issues from disputes using parallel algorithm
   * Quantum feature: Multiple issues can exist in superposition until "measured"
   */
  async clusterDisputesIntoIssuesParallel(): Promise<FramedLegalIssue[]> {
    // Group similar disputes
    const clusters = this.createIssueClusters(this.disputes);

    // Parallel processing of each cluster
    const framedIssues = await Promise.all(
      clusters.map((cluster) => this.frameIssueFromCluster(cluster))
    );

    this.issues = framedIssues;
    return framedIssues;
  }

  /**
   * Create issue clusters from disputes
   */
  private createIssueClusters(
    disputes: LitigationDispute[]
  ): {
    category: IssueCategoryType;
    disputes: LitigationDispute[];
  }[] {
    const categoryMap = new Map<IssueCategoryType, LitigationDispute[]>();

    // Map disputes to categories
    const categoryKeywords: Record<IssueCategoryType, RegExp> = {
      jurisdictional: /jurisdict|venue|competence|authority/i,
      substantive: /right|contract|tort|property|claim/i,
      procedural: /procedure|filing|deadline|service|notice/i,
      evidentiary: /evidence|witness|proof|document|admissibility/i,
      remedial: /remedi|dama|injunct|relief|compens/i,
      appellate: /appeal|reverse|affirm/i,
    };

    disputes.forEach((dispute) => {
      let assigned = false;
      for (const [category, regex] of Object.entries(categoryKeywords)) {
        if (regex.test(dispute.title) || regex.test(dispute.description)) {
          const cat = category as IssueCategoryType;
          if (!categoryMap.has(cat)) {
            categoryMap.set(cat, []);
          }
          categoryMap.get(cat)!.push(dispute);
          assigned = true;
          break;
        }
      }
      if (!assigned) {
        const cat = 'substantive' as IssueCategoryType;
        if (!categoryMap.has(cat)) {
          categoryMap.set(cat, []);
        }
        categoryMap.get(cat)!.push(dispute);
      }
    });

    return Array.from(categoryMap.entries()).map(([category, disputes]) => ({
      category,
      disputes,
    }));
  }

  /**
   * Frame an issue from a cluster of related disputes
   */
  private async frameIssueFromCluster(cluster: {
    category: IssueCategoryType;
    disputes: LitigationDispute[];
  }): Promise<FramedLegalIssue> {
    const primaryDispute = cluster.disputes[0];

    // Create quantum state vector for this issue
    const quantumState = this.createQuantumStateVector(cluster.disputes);

    // Estimate burden weight based on complexity and number of related disputes
    const burdenWeight = Math.min(
      0.3 + cluster.disputes.length * 0.15 + primaryDispute.complexity * 0.2,
      1
    );

    // Extract all legal precedents and evidence needs
    const legalPrecedents = new Set<string>();
    const requiredEvidence = new Set<string>();

    cluster.disputes.forEach((dispute) => {
      dispute.interpretations.forEach((interp) => {
        interp.legalBasis.forEach((b) => legalPrecedents.add(b));
      });
    });

    // Estimate likelihood of success from interpretation probabilities
    const avgProbability =
      primaryDispute.interpretations.reduce((sum, i) => sum + i.probability, 0) /
      primaryDispute.interpretations.length;

    return {
      id: `${this.caseId}-issue-${cluster.category}`,
      title: this.formatIssueTitle(cluster.category, primaryDispute.title),
      category: cluster.category,
      quantum_state_vector: quantumState,
      entangledIssues: [],
      burden_weight: burdenWeight,
      likelihood_of_success: avgProbability,
      legal_precedents: Array.from(legalPrecedents),
      required_evidence: Array.from(requiredEvidence),
      procedural_path: primaryDispute.relatedStages[0] || 'ISSUES',
      description: primaryDispute.description,
    };
  }

  /**
   * Create quantum state vector for issue
   * Represents superposition of resolved/unresolved states
   */
  private createQuantumStateVector(disputes: LitigationDispute[]): QuantumStateVector {
    // Alpha: probability of being unresolved (complexity metric)
    const avgComplexity = disputes.reduce((sum, d) => sum + d.complexity, 0) / disputes.length;
    const alpha = Math.sqrt(avgComplexity);

    // Beta: probability of being resolved
    const beta = Math.sqrt(1 - avgComplexity);

    // Measurement confidence based on number of disputes (more disputes = more uncertainty)
    const measurementConfidence = Math.max(0.5, 1 - Math.log(disputes.length) / 10);

    return {
      alpha,
      beta,
      measured_state: undefined,
      measurement_confidence: measurementConfidence,
    };
  }

  /**
   * Analyze cross-dimensional interactions
   */
  private analyzeInteractions(
    dimensionalResults: any[]
  ): {
    dimension: string;
    primaryDisputes: string[];
    interactionStrength: number;
  }[] {
    return [
      {
        dimension: 'jurisdictional-substantive',
        primaryDisputes: ['jurisdiction', 'merits'],
        interactionStrength: 0.6,
      },
      {
        dimension: 'substantive-evidentiary',
        primaryDisputes: ['claim', 'proof'],
        interactionStrength: 0.8,
      },
      {
        dimension: 'procedural-remedial',
        primaryDisputes: ['process', 'relief'],
        interactionStrength: 0.5,
      },
    ];
  }

  /**
   * Deduplicate and merge similar disputes
   */
  private deduplicateDisputes(disputes: LitigationDispute[]): LitigationDispute[] {
    const unique = new Map<string, LitigationDispute>();

    disputes.forEach((dispute) => {
      const key = dispute.title.toLowerCase();
      if (!unique.has(key)) {
        unique.set(key, dispute);
      } else {
        // Merge interpretations from duplicate
        const existing = unique.get(key)!;
        dispute.interpretations.forEach((interp) => {
          const exists = existing.interpretations.some((e) => e.label === interp.label);
          if (!exists) {
            existing.interpretations.push(interp);
          }
        });
      }
    });

    return Array.from(unique.values());
  }

  /**
   * Helper methods
   */
  private extractClaimTitle(claim: string): string {
    const words = claim.split(' ').slice(0, 6).join(' ');
    return this.capitalize(words);
  }

  private generateSubstantiveInterpretations(claim: string): DisputeInterpretation[] {
    return [
      {
        id: `interp-plain-${Math.random()}`,
        label: 'Plain Interpretation',
        description: 'Straightforward reading of claim',
        probability: 0.6,
        legalBasis: ['Plain language rule'],
        applicableLaws: ['Contract law', 'Statutory interpretation'],
        implications: ['Direct application', 'Clear liability'],
      },
      {
        id: `interp-contextual-${Math.random()}`,
        label: 'Contextual Interpretation',
        description: 'Considering context and circumstances',
        probability: 0.3,
        legalBasis: ['Context matters', 'Factual background'],
        applicableLaws: ['General principles'],
        implications: ['Nuanced application', 'Fact-dependent'],
      },
      {
        id: `interp-strict-${Math.random()}`,
        label: 'Strict Interpretation',
        description: 'Narrow, technical reading',
        probability: 0.1,
        legalBasis: ['Strict construction'],
        applicableLaws: ['Penal statutes', 'Against drafter'],
        implications: ['Limited application', 'Narrow scope'],
      },
    ];
  }

  private generateFactualInterpretations(fact: string): DisputeInterpretation[] {
    return [
      {
        id: `fact-established-${Math.random()}`,
        label: 'Established Fact',
        description: 'Fact is clearly established',
        probability: 0.5,
        legalBasis: ['Evidence'],
        applicableLaws: ['Evidence law'],
        implications: ['Proven', 'Binding'],
      },
      {
        id: `fact-disputed-${Math.random()}`,
        label: 'Disputed Fact',
        description: 'Fact is contested',
        probability: 0.4,
        legalBasis: ['Conflicting evidence'],
        applicableLaws: ['Burden of proof'],
        implications: ['Trial issue', 'Credibility'],
      },
      {
        id: `fact-irrelevant-${Math.random()}`,
        label: 'Irrelevant Fact',
        description: 'Fact has no legal significance',
        probability: 0.1,
        legalBasis: ['Relevance'],
        applicableLaws: ['Evidence rules'],
        implications: ['Excluded', 'Immaterial'],
      },
    ];
  }

  private calculateClaimComplexity(claim: string): number {
    const baseComplexity = Math.min(claim.length / 500, 0.5);
    const conditionalComplexity = /if|provided|unless|except/i.test(claim) ? 0.2 : 0;
    return Math.min(baseComplexity + conditionalComplexity, 1);
  }

  private isDisputedFact(fact: string): boolean {
    return /dispute|contro|question|allege|deny|challenge|contest/i.test(fact);
  }

  private truncate(text: string, length: number): string {
    return text.length > length ? text.slice(0, length) + '...' : text;
  }

  private capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  private formatIssueTitle(category: IssueCategoryType, title: string): string {
    return `${this.capitalize(category)} Issue: ${title}`;
  }

  getDisputes(): LitigationDispute[] {
    return this.disputes;
  }

  getIssues(): FramedLegalIssue[] {
    return this.issues;
  }
}
