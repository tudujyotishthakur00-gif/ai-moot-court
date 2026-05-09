/**
 * useIssuFraming Hook
 * React hook for integrating Quantum-Enhanced Issue Framing Engine
 * Handles state management, loading, and error handling for issue framing workflow
 */

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { QuantumIssuFramingEngine, type IssuFramingResult, type IssueAnalysisInput } from '@lib/issue-framing';

export interface UseIssuFramingState {
  isLoading: boolean;
  isComplete: boolean;
  error: Error | null;
  result: IssuFramingResult | null;
  progress: {
    phase: string;
    percentage: number;
    message: string;
  };
}

export interface UseIssuFramingActions {
  frameIssues: (input: IssueAnalysisInput) => Promise<IssuFramingResult>;
  reset: () => void;
  cancel: () => void;
}

/**
 * Hook for issue framing workflow
 */
export function useIssuFraming(): UseIssuFramingState & UseIssuFramingActions {
  const [state, setState] = useState<UseIssuFramingState>({
    isLoading: false,
    isComplete: false,
    error: null,
    result: null,
    progress: {
      phase: 'idle',
      percentage: 0,
      message: 'Ready to analyze case',
    },
  });

  const engineRef = useRef<QuantumIssuFramingEngine | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize engine on mount
  useEffect(() => {
    return () => {
      // Cleanup on unmount
      engineRef.current = null;
    };
  }, []);

  const frameIssues = useCallback(
    async (input: IssueAnalysisInput): Promise<IssuFramingResult> => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        isComplete: false,
        progress: {
          phase: 'initializing',
          percentage: 0,
          message: 'Initializing framing engine...',
        },
      }));

      try {
        // Create abort controller for this operation
        abortControllerRef.current = new AbortController();

        // Initialize engine
        engineRef.current = new QuantumIssuFramingEngine(input.caseId);

        // Update progress
        setState((prev) => ({
          ...prev,
          progress: {
            phase: 'extraction',
            percentage: 10,
            message: 'Extracting disputes across legal dimensions...',
          },
        }));

        // Run framing engine
        const result = await engineRef.current.frameIssues(input);

        // Check if cancelled
        if (abortControllerRef.current.signal.aborted) {
          throw new Error('Issue framing cancelled');
        }

        setState((prev) => ({
          ...prev,
          isLoading: false,
          isComplete: true,
          result,
          progress: {
            phase: 'complete',
            percentage: 100,
            message: `Framing complete: ${result.framedIssues.length} issues identified`,
          },
        }));

        return result;
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Unknown error during framing');

        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: err,
          progress: {
            phase: 'error',
            percentage: 0,
            message: `Error: ${err.message}`,
          },
        }));

        throw err;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      isComplete: false,
      error: null,
      result: null,
      progress: {
        phase: 'idle',
        percentage: 0,
        message: 'Ready to analyze case',
      },
    });
    engineRef.current = null;
  }, []);

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setState((prev) => ({
      ...prev,
      isLoading: false,
      progress: {
        phase: 'cancelled',
        percentage: 0,
        message: 'Framing cancelled by user',
      },
    }));
  }, []);

  return {
    ...state,
    frameIssues,
    reset,
    cancel,
  };
}

/**
 * Hook for viewing and analyzing framed issues
 */
export function useIssuAnalysis(result: IssuFramingResult | null) {
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

  const selectedIssue = selectedIssueId && result
    ? result.framedIssues.find((i) => i.id === selectedIssueId)
    : null;

  const issuesByCategory = useCallback(() => {
    if (!result) return {};

    const grouped: Record<string, typeof result.framedIssues> = {};
    result.framedIssues.forEach((issue) => {
      if (!grouped[issue.category]) {
        grouped[issue.category] = [];
      }
      grouped[issue.category].push(issue);
    });
    return grouped;
  }, [result]);

  const highBurdenIssues = useCallback(
    (threshold: number = 0.6) => {
      if (!result) return [];
      return result.framedIssues.filter((issue) => issue.burden_weight >= threshold);
    },
    [result]
  );

  const criticalIssues = useCallback(() => {
    if (!result) return [];
    return result.dependencyGraph.criticalPath.map((node) =>
      result.framedIssues.find((i) => i.id === node.issueId)
    ).filter(Boolean);
  }, [result]);

  const getDependentIssues = useCallback(
    (issueId: string) => {
      if (!result) return [];
      return result.dependencyGraph.edges
        .filter((edge) => edge.sourceIssueId === issueId)
        .map((edge) =>
          result.framedIssues.find((i) => i.id === edge.targetIssueId)
        )
        .filter(Boolean);
    },
    [result]
  );

  const getEntangledIssues = useCallback(
    (issueId: string) => {
      if (!result) return [];
      const issue = result.framedIssues.find((i) => i.id === issueId);
      if (!issue) return [];
      return issue.entangledIssues
        .map((entangled) =>
          result.framedIssues.find((i) => i.id === entangled.issueId)
        )
        .filter(Boolean);
    },
    [result]
  );

  return {
    selectedIssueId,
    setSelectedIssueId,
    selectedIssue,
    issuesByCategory: issuesByCategory(),
    highBurdenIssues: highBurdenIssues(),
    criticalIssues: criticalIssues(),
    getDependentIssues,
    getEntangledIssues,
    totalBurden: result?.totalProceduralBurden ?? 0,
    estimatedWeeks: result?.estimatedTimelineWeeks ?? 0,
    confidence: result?.confidence ?? 0,
    entanglement: result?.overallSystemEntanglement ?? 0,
  };
}

/**
 * Hook for burden matrix analysis
 */
export function useBurdenAnalysis(result: IssuFramingResult | null) {
  const totalBurden = result?.burdenMatrix.totalBurden ?? 0;

  const burdenByDimension = useCallback(() => {
    if (!result) return {};

    const distribution: Record<string, number> = {};
    result.burdenMatrix.dimensions.forEach((dim) => {
      distribution[dim.name] = Math.round(dim.weight * totalBurden);
    });
    return distribution;
  }, [result, totalBurden]);

  const burdenByIssue = useCallback(() => {
    if (!result) return {};

    const distribution: Record<string, number> = {};
    result.burdenMatrix.issueBurdenMap.forEach((map) => {
      distribution[map.issueId] = map.burdenScore;
    });
    return distribution;
  }, [result]);

  const requiredActionsForIssue = useCallback(
    (issueId: string) => {
      if (!result) return [];
      const map = result.burdenMatrix.issueBurdenMap.find((m) => m.issueId === issueId);
      return map?.requiredActions ?? [];
    },
    [result]
  );

  const totalEstimatedHours = useCallback(() => {
    if (!result) return 0;
    return result.burdenMatrix.issueBurdenMap.reduce((sum, map) => {
      const hours = map.requiredActions.reduce((s, action) => s + action.estimatedHours, 0);
      return sum + hours;
    }, 0);
  }, [result]);

  return {
    totalBurden,
    burdenByDimension: burdenByDimension(),
    burdenByIssue: burdenByIssue(),
    requiredActionsForIssue,
    totalEstimatedHours: totalEstimatedHours(),
    entanglementEffects: result?.burdenMatrix.entanglementEffects ?? [],
  };
}

/**
 * Hook for dependency graph analysis
 */
export function useDependencyAnalysis(result: IssuFramingResult | null) {
  const criticalPath = result?.dependencyGraph.criticalPath ?? [];
  const topologicalOrder = result?.dependencyGraph.topologicalOrdering ?? [];

  const estimatedTotalDays = useCallback(() => {
    const totalDays = criticalPath.reduce((sum, node) => sum + node.estimatedResolutionTime, 0);
    return totalDays;
  }, [criticalPath]);

  const getDependencies = useCallback(
    (issueId: string) => {
      if (!result) return { incoming: [], outgoing: [] };

      const incoming = result.dependencyGraph.edges
        .filter((edge) => edge.targetIssueId === issueId)
        .map((edge) => ({
          issueId: edge.sourceIssueId,
          type: edge.dependencyType,
          strength: edge.strength,
        }));

      const outgoing = result.dependencyGraph.edges
        .filter((edge) => edge.sourceIssueId === issueId)
        .map((edge) => ({
          issueId: edge.targetIssueId,
          type: edge.dependencyType,
          strength: edge.strength,
        }));

      return { incoming, outgoing };
    },
    [result]
  );

  const getIssueAtStage = useCallback(
    (stage: string) => {
      if (!result) return null;
      const node = result.dependencyGraph.nodes.find((n) => n.proceduralStage === stage);
      return node
        ? result.framedIssues.find((i) => i.id === node.issueId)
        : null;
    },
    [result]
  );

  return {
    criticalPath,
    topologicalOrder,
    estimatedTotalDays: estimatedTotalDays(),
    getDependencies,
    getIssueAtStage,
    hasCircularDependencies: topologicalOrder.length < (result?.framedIssues.length ?? 0),
  };
}

/**
 * Hook for quantum metrics analysis
 */
export function useQuantumMetrics(result: IssuFramingResult | null) {
  const overallEntanglement = result?.overallSystemEntanglement ?? 0;
  const confidence = result?.confidence ?? 0;

  const issueCoherence = useCallback(() => {
    if (!result) return {};

    const coherence: Record<string, number> = {};
    result.framedIssues.forEach((issue) => {
      coherence[issue.id] = issue.quantum_state_vector.measurement_confidence;
    });
    return coherence;
  }, [result]);

  const entanglementStrengths = useCallback(() => {
    if (!result) return [];

    return result.framedIssues
      .flatMap((issue) =>
        issue.entangledIssues.map((entangled) => ({
          source: issue.id,
          target: entangled.issueId,
          strength: entangled.entanglementStrength,
        }))
      )
      .sort((a, b) => b.strength - a.strength);
  }, [result]);

  const superpositionSpread = useCallback(() => {
    if (!result) return 0;

    const alphas = result.framedIssues.map((i) => i.quantum_state_vector.alpha);
    const mean = alphas.reduce((a, b) => a + b, 0) / Math.max(alphas.length, 1);
    const variance =
      alphas.reduce((sum, a) => sum + Math.pow(a - mean, 2), 0) / Math.max(alphas.length, 1);
    return Math.sqrt(variance);
  }, [result]);

  return {
    overallEntanglement,
    confidence,
    issueCoherence: issueCoherence(),
    entanglementStrengths: entanglementStrengths(),
    superpositionSpread: superpositionSpread(),
    systemHealth: {
      wellDefined: (result?.framedIssues ?? []).filter(
        (i) => i.quantum_state_vector.measurement_confidence > 0.7
      ).length,
      ambiguous: (result?.framedIssues ?? []).filter(
        (i) => i.quantum_state_vector.measurement_confidence <= 0.7
      ).length,
    },
  };
}
