/**
 * Quantum-Enhanced Issue Framing Engine
 * 
 * Complete orchestration layer that combines:
 * - Quantum Issue Analyzer: Multi-dimensional dispute extraction and parallel issue clustering
 * - Procedural Graph Engine: Builds dependency graphs and burden matrices
 * - Legal Semantic Processor: Semantic litigation mapping and concept analysis
 * 
 * Outputs:
 * - Framed legal issues with quantum state vectors
 * - Burden matrix with multi-dimensional allocation
 * - Issue dependency graph with critical paths
 * - Semantic litigation map
 */

export { QuantumIssueAnalyzer } from './quantumAnalyzer';
export { ProceduralGraphEngine } from './proceduralGraphEngine';
export {
  LegalSemanticProcessor,
  type LegalConcept,
  type SemanticRelation,
  type LitigationSemanticsMap,
  type ConceptCluster,
} from './semanticProcessor';

export type {
  LitigationDispute,
  DisputeInterpretation,
  FramedLegalIssue,
  QuantumStateVector,
  BurdenMatrix,
  BurdenDimension,
  BurdenEntanglement,
  ProcedureRequirement,
  IssueDependencyGraph,
  IssueGraphNode,
  IssueDependencyEdge,
  IssuFramingResult,
  IssueAnalysisInput,
  DisputeExtractionResult,
  IssueCategoryType,
} from './types';

import { QuantumIssueAnalyzer } from './quantumAnalyzer';
import { ProceduralGraphEngine } from './proceduralGraphEngine';
import { LegalSemanticProcessor } from './semanticProcessor';
import type {
  IssuFramingResult,
  IssueAnalysisInput,
  FramedLegalIssue,
} from './types';

/**
 * QuantumIssuFramingEngine
 * 
 * Main orchestrator for the complete issue framing workflow
 * Combines quantum analysis, procedural engineering, and semantic processing
 */
export class QuantumIssuFramingEngine {
  private caseId: string;
  private analyzer: QuantumIssueAnalyzer;
  private graphEngine: ProceduralGraphEngine | null = null;
  private semanticProcessor: LegalSemanticProcessor;

  constructor(caseId: string) {
    this.caseId = caseId;
    this.analyzer = new QuantumIssueAnalyzer(caseId);
    this.semanticProcessor = new LegalSemanticProcessor(caseId);
  }

  /**
   * Execute complete issue framing workflow
   * 
   * Phase 1: Extract disputes across multiple dimensions (quantum parallel processing)
   * Phase 2: Cluster disputes into framed issues with quantum state vectors
   * Phase 3: Process semantic information and enhance issues
   * Phase 4: Build procedural burden matrix
   * Phase 5: Build issue dependency graph with critical paths
   * Phase 6: Integrate all outputs into final framing result
   */
  async frameIssues(input: IssueAnalysisInput): Promise<IssuFramingResult> {
    const startTime = Date.now();

    // Phase 1: Multi-dimensional dispute extraction
    console.log(`[${this.caseId}] Phase 1: Extracting disputes across dimensions...`);
    const disputeResult = await this.analyzer.extractDisputesMultiDimensional(input);
    console.log(
      `[${this.caseId}] Extracted ${disputeResult.totalDisputes} disputes, avg complexity: ${disputeResult.averageComplexity.toFixed(2)}`
    );

    // Phase 2: Parallel issue clustering
    console.log(`[${this.caseId}] Phase 2: Clustering disputes into issues...`);
    const framedIssues = await this.analyzer.clusterDisputesIntoIssuesParallel();
    console.log(`[${this.caseId}] Framed ${framedIssues.length} legal issues`);

    // Phase 3: Semantic processing and enhancement
    console.log(`[${this.caseId}] Phase 3: Processing legal semantics...`);
    const semanticsMap = await this.semanticProcessor.processCaseSemantics(input);
    const enhancedIssues =
      this.semanticProcessor.enhanceIssuesWithSemantics(framedIssues);
    console.log(
      `[${this.caseId}] Semantic completion: ${(semanticsMap.semanticCompletion * 100).toFixed(1)}%`
    );
    console.log(`[${this.caseId}] Extracted ${semanticsMap.concepts.length} legal concepts`);

    // Phase 4: Build procedural graph and burden matrix
    console.log(`[${this.caseId}] Phase 4: Building procedural structures...`);
    this.graphEngine = new ProceduralGraphEngine(this.caseId, enhancedIssues);
    const burdenMatrix = this.graphEngine.buildBurdenMatrix();
    console.log(
      `[${this.caseId}] Total procedural burden: ${burdenMatrix.totalBurden.toFixed(1)} units`
    );

    // Phase 5: Build dependency graph
    console.log(`[${this.caseId}] Phase 5: Building issue dependency graph...`);
    const dependencyGraph = this.graphEngine.buildDependencyGraph();
    console.log(
      `[${this.caseId}] Critical path: ${dependencyGraph.criticalPath.length} issues`
    );

    // Phase 6: Calculate quantum entanglement metrics
    const overallEntanglement = this.calculateOverallEntanglement(enhancedIssues);
    const estimatedTimeline = this.estimateTimeline(dependencyGraph);

    console.log(`[${this.caseId}] Overall issue entanglement: ${(overallEntanglement * 100).toFixed(1)}%`);
    console.log(`[${this.caseId}] Estimated timeline: ${estimatedTimeline} weeks`);

    const elapsedTime = Date.now() - startTime;
    console.log(`[${this.caseId}] Framing completed in ${(elapsedTime / 1000).toFixed(2)}s`);

    // Return complete framing result
    return {
      caseId: this.caseId,
      timestamp: new Date(),
      framedIssues: enhancedIssues,
      burdenMatrix,
      dependencyGraph,
      overallSystemEntanglement: overallEntanglement,
      totalProceduralBurden: burdenMatrix.totalBurden,
      estimatedTimelineWeeks: estimatedTimeline,
      confidence: this.calculateConfidence(
        framedIssues,
        semanticsMap.semanticCompletion
      ),
    };
  }

  /**
   * Calculate overall system entanglement
   * Measures degree to which issues are dependent and interconnected
   */
  private calculateOverallEntanglement(issues: FramedLegalIssue[]): number {
    if (issues.length === 0) return 0;

    let totalEntanglement = 0;

    issues.forEach((issue) => {
      // Base entanglement from quantum state
      const stateEntanglement = 1 - issue.quantum_state_vector.measurement_confidence;

      // Entanglement from interconnections
      const connectionEntanglement =
        Math.min(issue.entangledIssues.length, 5) / 5;

      totalEntanglement += stateEntanglement * 0.5 + connectionEntanglement * 0.5;
    });

    return Math.min(totalEntanglement / issues.length, 1);
  }

  /**
   * Estimate litigation timeline based on dependency graph
   */
  private estimateTimeline(dependencyGraph: any): number {
    if (dependencyGraph.criticalPath.length === 0) {
      return 4; // 4 weeks default
    }

    const criticalPathTime = dependencyGraph.criticalPath.reduce(
      (sum: number, node: any) => sum + node.estimatedResolutionTime,
      0
    );

    // Convert days to weeks, add 20% buffer
    return Math.ceil((criticalPathTime / 7) * 1.2);
  }

  /**
   * Calculate overall confidence in the framing
   */
  private calculateConfidence(issues: FramedLegalIssue[], semanticCompletion: number): number {
    if (issues.length === 0) return 0;

    // Average measurement confidence across issues
    const avgMeasurementConfidence =
      issues.reduce((sum, issue) => sum + issue.quantum_state_vector.measurement_confidence, 0) /
      issues.length;

    // Issue coverage: how many issues identified
    const coverageConfidence = Math.min(issues.length / 5, 1);

    // Combine with semantic completion
    return (avgMeasurementConfidence * 0.4 + coverageConfidence * 0.3 + semanticCompletion * 0.3);
  }

  /**
   * Get issues by category
   */
  getIssuesByCategory(category: string): FramedLegalIssue[] {
    return this.analyzer.getIssues().filter((issue) => issue.category === category);
  }

  /**
   * Get high-burden issues (procedurally complex)
   */
  getHighBurdenIssues(threshold: number = 0.6): FramedLegalIssue[] {
    return this.analyzer.getIssues().filter((issue) => issue.burden_weight >= threshold);
  }

  /**
   * Get disputes
   */
  getDisputes() {
    return this.analyzer.getDisputes();
  }

  /**
   * Get framed issues
   */
  getIssues() {
    return this.analyzer.getIssues();
  }

  /**
   * Export complete analysis as JSON
   */
  exportAnalysis() {
    return {
      caseId: this.caseId,
      disputes: this.analyzer.getDisputes(),
      issues: this.analyzer.getIssues(),
      semantics: this.semanticProcessor.getSemanticsMap(),
    };
  }
}

/**
 * Convenience function to create and run issue framing
 */
export async function frameIssuessForCase(
  caseId: string,
  input: IssueAnalysisInput
): Promise<IssuFramingResult> {
  const engine = new QuantumIssuFramingEngine(caseId);
  return engine.frameIssues(input);
}
