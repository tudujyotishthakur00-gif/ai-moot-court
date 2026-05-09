/**
 * Procedural Graph Engine
 * Builds issue dependency graphs and burden matrix structures
 * Models procedural burden allocation and causal relationships between issues
 */

import type {
  FramedLegalIssue,
  BurdenMatrix,
  BurdenDimension,
  BurdenEntanglement,
  ProcedureRequirement,
  IssueDependencyGraph,
  IssueGraphNode,
  IssueDependencyEdge,
} from './types';

/**
 * ProceduralGraphEngine: Builds dependency graphs and burden structures
 * Maps issues to procedural requirements and quantum entanglement effects
 */
export class ProceduralGraphEngine {
  private caseId: string;
  private issues: FramedLegalIssue[];

  constructor(caseId: string, issues: FramedLegalIssue[]) {
    this.caseId = caseId;
    this.issues = issues;
  }

  /**
   * Build complete burden matrix from issues
   * Multi-dimensional allocation of procedural burden
   */
  buildBurdenMatrix(): BurdenMatrix {
    const dimensions = this.createBurdenDimensions();
    const issueBurdenMap = this.mapIssuesToBurdens(dimensions);
    const entanglementEffects = this.calculateEntanglementEffects();
    const totalBurden = issueBurdenMap.reduce((sum, m) => sum + m.burdenScore, 0);

    return {
      id: `${this.caseId}-burden-matrix`,
      caseId: this.caseId,
      totalBurden: Math.min(totalBurden, 100),
      dimensions,
      issueBurdenMap,
      entanglementEffects,
    };
  }

  /**
   * Create burden dimensions
   * Multi-dimensional representation of procedural requirements
   */
  private createBurdenDimensions(): BurdenDimension[] {
    const issueCount = this.issues.length;

    return [
      {
        name: 'evidence_collection',
        weight: 0.25,
        totalUnits: Math.ceil(issueCount * 20),
        distributedLoad: this.distributeBurden(issueCount, 0.25),
      },
      {
        name: 'expert_witnesses',
        weight: 0.15,
        totalUnits: Math.ceil(issueCount * 3),
        distributedLoad: this.distributeBurden(issueCount, 0.15),
      },
      {
        name: 'discovery_process',
        weight: 0.25,
        totalUnits: Math.ceil(issueCount * 15),
        distributedLoad: this.distributeBurden(issueCount, 0.25),
      },
      {
        name: 'motion_practice',
        weight: 0.15,
        totalUnits: Math.ceil(issueCount * 5),
        distributedLoad: this.distributeBurden(issueCount, 0.15),
      },
      {
        name: 'hearing_preparation',
        weight: 0.2,
        totalUnits: Math.ceil(issueCount * 10),
        distributedLoad: this.distributeBurden(issueCount, 0.2),
      },
    ];
  }

  /**
   * Distribute burden across issues
   */
  private distributeBurden(issueCount: number, dimension: number): number[] {
    const distribution: number[] = [];
    for (let i = 0; i < issueCount; i++) {
      const issue = this.issues[i];
      // Burden is weighted by issue complexity
      const issueBurden = issue.burden_weight * dimension * 10;
      distribution.push(issueBurden);
    }
    return distribution;
  }

  /**
   * Map issues to procedural burden requirements
   */
  private mapIssuesToBurdens(
    dimensions: BurdenDimension[]
  ): BurdenMatrix['issueBurdenMap'] {
    return this.issues.map((issue, idx) => {
      const baseBurden = issue.burden_weight * 50; // Scale to 0-50

      // Add burden based on complexity
      const complexityBurden = this.calculateComplexityBurden(issue);

      // Add burden based on evidence requirements
      const evidenceBurden = issue.required_evidence.length * 5;

      const totalBurdenScore = Math.min(baseBurden + complexityBurden + evidenceBurden, 50);

      return {
        issueId: issue.id,
        burdenScore: totalBurdenScore,
        affectedParties: this.identifyAffectedParties(issue),
        requiredActions: this.generateRequiredActions(issue),
      };
    });
  }

  /**
   * Calculate complexity-based burden
   */
  private calculateComplexityBurden(issue: FramedLegalIssue): number {
    const superpositionComplexity = 1 - issue.quantum_state_vector.measurement_confidence;
    const entanglementComplexity = issue.entangledIssues.length * 2;
    return superpositionComplexity * 15 + entanglementComplexity;
  }

  /**
   * Identify parties affected by an issue
   */
  private identifyAffectedParties(issue: FramedLegalIssue): string[] {
    // This would typically come from case metadata
    // For now, return generic parties
    switch (issue.category) {
      case 'jurisdictional':
        return ['Court', 'All Parties'];
      case 'substantive':
        return ['Plaintiff', 'Defendant'];
      case 'procedural':
        return ['All Parties', 'Court'];
      case 'evidentiary':
        return ['Plaintiff', 'Defendant'];
      case 'remedial':
        return ['Plaintiff', 'Court'];
      case 'appellate':
        return ['Appellant', 'Respondent'];
      default:
        return ['All Parties'];
    }
  }

  /**
   * Generate required procedural actions for an issue
   */
  private generateRequiredActions(issue: FramedLegalIssue): ProcedureRequirement[] {
    const actions: ProcedureRequirement[] = [];
    const stageIndex = this.getLitigationStageIndex(issue.procedural_path);

    // Evidence gathering
    if (issue.required_evidence.length > 0) {
      actions.push({
        stage: 'EVIDENCE',
        action: `Gather evidence for ${issue.category} issue`,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        complexity: issue.quantum_state_vector.measurement_confidence > 0.7 ? 'low' : 'high',
        estimatedHours: issue.required_evidence.length * 2,
      });
    }

    // Legal research
    if (issue.legal_precedents.length > 0) {
      actions.push({
        stage: 'ARGUMENTS',
        action: `Research precedents for ${issue.category} issue`,
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        complexity: 'medium',
        estimatedHours: 8,
      });
    }

    // Discovery-related actions
    if (issue.category === 'evidentiary' || issue.category === 'substantive') {
      actions.push({
        stage: 'PLEADINGS',
        action: `Issue discovery requests related to ${issue.title}`,
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        complexity: 'medium',
        estimatedHours: 6,
      });
    }

    // Hearing preparation
    actions.push({
      stage: 'ARGUMENTS',
      action: `Prepare hearing arguments for ${issue.category} issue`,
      deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      complexity: issue.entangledIssues.length > 2 ? 'high' : 'medium',
      estimatedHours: 12,
    });

    return actions;
  }

  /**
   * Calculate quantum entanglement effects between issues
   * How does burden on one issue affect others?
   */
  private calculateEntanglementEffects(): BurdenEntanglement[] {
    const entanglements: BurdenEntanglement[] = [];

    // For each pair of issues, calculate entanglement
    for (let i = 0; i < this.issues.length; i++) {
      for (let j = i + 1; j < this.issues.length; j++) {
        const issue1 = this.issues[i];
        const issue2 = this.issues[j];

        const entanglementStrength = this.calculateEntanglementStrength(issue1, issue2);
        if (entanglementStrength > 0.1) {
          // Only include significant entanglements
          entanglements.push({
            sourceIssueId: issue1.id,
            targetIssueId: issue2.id,
            burdenMultiplier: 1 + entanglementStrength * 0.5,
            description: `${issue1.category} issue affects ${issue2.category} proceedings`,
          });
        }
      }
    }

    return entanglements;
  }

  /**
   * Calculate entanglement strength between two issues
   */
  private calculateEntanglementStrength(issue1: FramedLegalIssue, issue2: FramedLegalIssue): number {
    let strength = 0;

    // Same category increases entanglement
    if (issue1.category === issue2.category) {
      strength += 0.3;
    }

    // Overlapping evidence requirements
    const sharedEvidence = issue1.required_evidence.filter((e) =>
      issue2.required_evidence.includes(e)
    ).length;
    strength += (sharedEvidence / Math.max(issue1.required_evidence.length, 1)) * 0.2;

    // Overlapping precedents
    const sharedPrecedents = issue1.legal_precedents.filter((p) =>
      issue2.legal_precedents.includes(p)
    ).length;
    strength += (sharedPrecedents / Math.max(issue1.legal_precedents.length, 1)) * 0.2;

    // Sequential procedural stages increase entanglement
    const stage1Idx = this.getLitigationStageIndex(issue1.procedural_path);
    const stage2Idx = this.getLitigationStageIndex(issue2.procedural_path);
    if (Math.abs(stage1Idx - stage2Idx) <= 2) {
      strength += 0.2;
    }

    return Math.min(strength, 1);
  }

  /**
   * Build issue dependency graph
   * Represents causal and procedural relationships between issues
   */
  buildDependencyGraph(): IssueDependencyGraph {
    const nodes = this.createGraphNodes();
    const edges = this.createDependencyEdges();
    const criticalPath = this.findCriticalPath(nodes, edges);
    const topologicalOrdering = this.topologicalSort(nodes, edges);

    return {
      id: `${this.caseId}-dependency-graph`,
      caseId: this.caseId,
      nodes,
      edges,
      criticalPath,
      topologicalOrdering,
    };
  }

  /**
   * Create graph nodes for each issue
   */
  private createGraphNodes(): IssueGraphNode[] {
    return this.issues.map((issue) => ({
      issueId: issue.id,
      title: issue.title,
      entanglementDegree: issue.entangledIssues.length,
      superpositionCoherence: issue.quantum_state_vector.measurement_confidence,
      criticalityScore: issue.burden_weight * (1 - issue.likelihood_of_success),
      proceduralStage: issue.procedural_path,
      estimatedResolutionTime: this.estimateResolutionTime(issue),
    }));
  }

  /**
   * Create dependency edges between issues
   */
  private createDependencyEdges(): IssueDependencyEdge[] {
    const edges: IssueDependencyEdge[] = [];

    for (let i = 0; i < this.issues.length; i++) {
      for (let j = 0; j < this.issues.length; j++) {
        if (i === j) continue;

        const source = this.issues[i];
        const target = this.issues[j];

        // Determine dependency type and strength
        const dependencyInfo = this.determineDependency(source, target);
        if (dependencyInfo) {
          edges.push({
            sourceIssueId: source.id,
            targetIssueId: target.id,
            dependencyType: dependencyInfo.type,
            strength: dependencyInfo.strength,
            delayImpact: this.calculateDelayImpact(source, target),
          });
        }
      }
    }

    return edges;
  }

  /**
   * Determine dependency relationship between two issues
   */
  private determineDependency(
    source: FramedLegalIssue,
    target: FramedLegalIssue
  ): { type: IssueDependencyEdge['dependencyType']; strength: number } | null {
    // Jurisdictional issues are prerequisites for substantive issues
    if (source.category === 'jurisdictional' && target.category !== 'jurisdictional') {
      return { type: 'prerequisite', strength: 0.9 };
    }

    // Evidentiary issues are prerequisites for substantive determination
    if (
      source.category === 'evidentiary' &&
      (target.category === 'substantive' || target.category === 'remedial')
    ) {
      return { type: 'evidentiary', strength: 0.7 };
    }

    // Procedural issues can affect timing of other issues
    if (source.category === 'procedural') {
      return { type: 'temporal', strength: 0.5 };
    }

    // Check for logical relationships
    const sharedEvidenceRatio = this.calculateSharedEvidenceRatio(source, target);
    if (sharedEvidenceRatio > 0.3) {
      return { type: 'causal', strength: sharedEvidenceRatio };
    }

    // Substantive issues can affect remedy determination
    if (source.category === 'substantive' && target.category === 'remedial') {
      return { type: 'causal', strength: 0.6 };
    }

    return null;
  }

  /**
   * Calculate ratio of shared evidence
   */
  private calculateSharedEvidenceRatio(issue1: FramedLegalIssue, issue2: FramedLegalIssue): number {
    const shared = issue1.required_evidence.filter((e) => issue2.required_evidence.includes(e))
      .length;
    const total = Math.max(issue1.required_evidence.length, issue2.required_evidence.length);
    return total === 0 ? 0 : shared / total;
  }

  /**
   * Calculate delay impact if one issue is delayed
   */
  private calculateDelayImpact(source: FramedLegalIssue, target: FramedLegalIssue): number {
    const sourceStageIdx = this.getLitigationStageIndex(source.procedural_path);
    const targetStageIdx = this.getLitigationStageIndex(target.procedural_path);

    // Later stages depend on earlier stages
    if (sourceStageIdx < targetStageIdx) {
      return 3 + (targetStageIdx - sourceStageIdx) * 2;
    }

    return 0;
  }

  /**
   * Find critical path: sequence of issues with highest combined burden
   */
  private findCriticalPath(nodes: IssueGraphNode[], edges: IssueDependencyEdge[]): IssueGraphNode[] {
    // Simple critical path calculation: find path with highest burden sum
    const paths = this.findAllPaths(nodes, edges);

    if (paths.length === 0) {
      return nodes.sort((a, b) => b.criticalityScore - a.criticalityScore).slice(0, 3);
    }

    const criticalPath = paths.reduce((max, current) => {
      const maxBurden = max.reduce((sum, node) => sum + node.criticalityScore, 0);
      const currentBurden = current.reduce((sum, node) => sum + node.criticalityScore, 0);
      return currentBurden > maxBurden ? current : max;
    });

    return criticalPath;
  }

  /**
   * Find all paths in dependency graph
   */
  private findAllPaths(nodes: IssueGraphNode[], edges: IssueDependencyEdge[]): IssueGraphNode[][] {
    const paths: IssueGraphNode[][] = [];

    // Build adjacency list
    const adj = new Map<string, string[]>();
    nodes.forEach((node) => adj.set(node.issueId, []));
    edges.forEach((edge) => {
      const targets = adj.get(edge.sourceIssueId) || [];
      targets.push(edge.targetIssueId);
      adj.set(edge.sourceIssueId, targets);
    });

    // Find starting nodes (no incoming edges)
    const inDegree = new Map<string, number>();
    nodes.forEach((node) => inDegree.set(node.issueId, 0));
    edges.forEach((edge) => {
      inDegree.set(edge.targetIssueId, (inDegree.get(edge.targetIssueId) || 0) + 1);
    });

    const startNodes = nodes.filter((n) => (inDegree.get(n.issueId) || 0) === 0);

    // DFS from each start node
    startNodes.forEach((start) => {
      const path: IssueGraphNode[] = [];
      this.dfsPath(start.issueId, nodes, adj, path, paths);
    });

    return paths.length > 0 ? paths : [nodes.slice(0, Math.min(3, nodes.length))];
  }

  /**
   * DFS helper for finding paths
   */
  private dfsPath(
    nodeId: string,
    nodes: IssueGraphNode[],
    adj: Map<string, string[]>,
    currentPath: IssueGraphNode[],
    allPaths: IssueGraphNode[][]
  ): void {
    const node = nodes.find((n) => n.issueId === nodeId);
    if (!node) return;

    currentPath.push(node);

    const neighbors = adj.get(nodeId) || [];
    if (neighbors.length === 0) {
      // Leaf node: save path
      allPaths.push([...currentPath]);
    } else {
      neighbors.forEach((neighborId) => {
        this.dfsPath(neighborId, nodes, adj, currentPath, allPaths);
      });
    }

    currentPath.pop();
  }

  /**
   * Topological sort of issues
   */
  private topologicalSort(nodes: IssueGraphNode[], edges: IssueDependencyEdge[]): string[] {
    const inDegree = new Map<string, number>();
    const adj = new Map<string, string[]>();

    // Initialize
    nodes.forEach((node) => {
      inDegree.set(node.issueId, 0);
      adj.set(node.issueId, []);
    });

    // Build graph
    edges.forEach((edge) => {
      const targets = adj.get(edge.sourceIssueId) || [];
      targets.push(edge.targetIssueId);
      adj.set(edge.sourceIssueId, targets);
      inDegree.set(edge.targetIssueId, (inDegree.get(edge.targetIssueId) || 0) + 1);
    });

    // Kahn's algorithm
    const queue: string[] = [];
    const result: string[] = [];

    inDegree.forEach((degree, nodeId) => {
      if (degree === 0) queue.push(nodeId);
    });

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      result.push(nodeId);

      const neighbors = adj.get(nodeId) || [];
      neighbors.forEach((neighborId) => {
        inDegree.set(neighborId, (inDegree.get(neighborId) || 0) - 1);
        if (inDegree.get(neighborId) === 0) {
          queue.push(neighborId);
        }
      });
    }

    // If not all nodes included, append remaining (cyclic graph handling)
    const included = new Set(result);
    nodes.forEach((node) => {
      if (!included.has(node.issueId)) {
        result.push(node.issueId);
      }
    });

    return result;
  }

  /**
   * Helper methods
   */
  private estimateResolutionTime(issue: FramedLegalIssue): number {
    const baseTime = 15; // Base 15 days
    const complexityTime = (1 - issue.quantum_state_vector.measurement_confidence) * 20;
    const entanglementTime = issue.entangledIssues.length * 3;
    return Math.round(baseTime + complexityTime + entanglementTime);
  }

  private getLitigationStageIndex(stage: string): number {
    const stageOrder: Record<string, number> = {
      DRAFTING: 0,
      FILED: 1,
      SCRUTINY: 2,
      DEFECTS: 3,
      REGISTERED: 4,
      ADMISSION: 5,
      NOTICE: 6,
      SERVICE: 7,
      PLEADINGS: 8,
      ISSUES: 9,
      EVIDENCE: 10,
      ARGUMENTS: 11,
      JUDGMENT: 12,
      DECREE: 13,
      APPEAL: 14,
      EXECUTION: 15,
      CLOSED: 16,
    };
    return stageOrder[stage] ?? 9;
  }
}
