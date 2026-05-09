/**
 * Quantum-Enhanced Issue Framing Types
 * Defines data structures for multi-dimensional dispute extraction,
 * parallel issue clustering, and probabilistic burden allocation
 */

/**
 * Represents a litigation dispute in quantum superposition
 * Multiple interpretations exist simultaneously until "measured"
 */
export interface LitigationDispute {
  id: string;
  title: string;
  description: string;
  // Quantum superposition: competing interpretations with probabilities
  interpretations: DisputeInterpretation[];
  // Measured (collapsed) state
  measuredInterpretation?: DisputeInterpretation;
  complexity: number; // 0-1: entropy of the dispute
  affectedParties: string[];
  relatedStages: string[];
}

/**
 * A possible interpretation of a dispute
 * Each carries a probability amplitude
 */
export interface DisputeInterpretation {
  id: string;
  label: string;
  description: string;
  probability: number; // 0-1: probability amplitude
  legalBasis: string[];
  applicableLaws: string[];
  implications: string[];
}

/**
 * Represents a framed legal issue
 * Issues are clustered from disputes through quantum parallel processing
 */
export interface FramedLegalIssue {
  id: string;
  title: string;
  category: IssueCategoryType;
  quantum_state_vector: QuantumStateVector;
  // Entanglement: which other issues are dependent on this one
  entangledIssues: {
    issueId: string;
    entanglementStrength: number; // 0-1
    dependencyType: 'prerequisite' | 'mutually_exclusive' | 'reinforcing' | 'contradictory';
  }[];
  burden_weight: number; // 0-1: how much procedural burden
  likelihood_of_success: number; // 0-1: quantum probability
  legal_precedents: string[];
  required_evidence: string[];
  procedural_path: string; // Litigation stage at which this issue is primary
  description: string;
}

export type IssueCategoryType =
  | 'jurisdictional'
  | 'substantive'
  | 'procedural'
  | 'evidentiary'
  | 'remedial'
  | 'appellate';

/**
 * Quantum State Vector
 * Simulates a qubit's superposition - multiple issue states simultaneously
 */
export interface QuantumStateVector {
  alpha: number; // Amplitude for state 0 (unresolved/ambiguous)
  beta: number; // Amplitude for state 1 (clearly framed)
  measured_state?: 0 | 1; // Collapsed state after "measurement"
  measurement_confidence: number; // 0-1
}

/**
 * Procedural Burden Matrix
 * Maps issues to procedural costs and requirements
 */
export interface BurdenMatrix {
  id: string;
  caseId: string;
  totalBurden: number; // Sum of all burden weights
  // Multi-dimensional burden allocation
  dimensions: BurdenDimension[];
  // Issue-to-burden mapping
  issueBurdenMap: {
    issueId: string;
    burdenScore: number;
    affectedParties: string[];
    requiredActions: ProcedureRequirement[];
  }[];
  // Entanglement effects: how burden on one issue affects others
  entanglementEffects: BurdenEntanglement[];
}

export interface BurdenDimension {
  name: string; // e.g., "evidence_collection", "expert_witnesses", "discovery", "motion_practice"
  weight: number; // 0-1: relative importance
  totalUnits: number; // e.g., hours, documents, experts needed
  distributedLoad: number[]; // How load is distributed across issues
}

export interface BurdenEntanglement {
  sourceIssueId: string;
  targetIssueId: string;
  burdenMultiplier: number; // >1 increases burden on target when source is active
  description: string;
}

export interface ProcedureRequirement {
  stage: string;
  action: string;
  deadline: Date;
  complexity: 'low' | 'medium' | 'high';
  estimatedHours: number;
}

/**
 * Issue Dependency Graph
 * Represents causal and logical relationships between issues
 * Edges represent procedural and logical dependencies
 */
export interface IssueDependencyGraph {
  id: string;
  caseId: string;
  nodes: IssueGraphNode[];
  edges: IssueDependencyEdge[];
  criticalPath: IssueGraphNode[]; // Path of issues with highest combined burden
  topologicalOrdering: string[]; // Issues ordered by procedural sequence
}

export interface IssueGraphNode {
  issueId: string;
  title: string;
  // Quantum metrics
  entanglementDegree: number; // Number of connected nodes
  superpositionCoherence: number; // 0-1: how well-defined is this issue
  criticalityScore: number; // 0-1: impact on case outcome
  proceduralStage: string;
  estimatedResolutionTime: number; // days
}

export interface IssueDependencyEdge {
  sourceIssueId: string;
  targetIssueId: string;
  dependencyType: 'prerequisite' | 'causal' | 'evidentiary' | 'temporal' | 'logical';
  strength: number; // 0-1: how strong is the dependency
  delayImpact: number; // How many days delay in source affects target
}

/**
 * Complete Issue Framing Output
 * Aggregates all framing artifacts
 */
export interface IssuFramingResult {
  caseId: string;
  timestamp: Date;
  // The three main outputs
  framedIssues: FramedLegalIssue[];
  burdenMatrix: BurdenMatrix;
  dependencyGraph: IssueDependencyGraph;
  // Quantum metrics
  overallSystemEntanglement: number; // 0-1: degree to which issues are entangled
  totalProceduralBurden: number;
  estimatedTimelineWeeks: number;
  confidence: number; // 0-1: confidence in framing
}

/**
 * Quantum Issue Analysis Input
 * Raw case data to be processed
 */
export interface IssueAnalysisInput {
  caseId: string;
  description: string;
  facts: string[];
  parties: string[];
  claimsAndDefenses: string[];
  precedents: string[];
  currentStage: string;
  historicalContext?: string;
}

/**
 * Multi-dimensional dispute extraction result
 * Captures all disputes across different legal dimensions
 */
export interface DisputeExtractionResult {
  extractedDisputes: LitigationDispute[];
  dimensionalAnalysis: {
    dimension: string;
    primaryDisputes: string[];
    interactionStrength: number;
  }[];
  totalDisputes: number;
  averageComplexity: number;
}
