import { evaluateWithQuantumArchitecture, QuantumEvaluationMetrics } from './quantumEngine';

export interface QuantumEvaluationRequest {
  argument: string;
  transcriptLength: number;
  judgeId?: string;
  useRealQuantum?: boolean;
}

export interface QuantumEvaluationResult {
  metrics: QuantumEvaluationMetrics;
  isMock: boolean;
  source: 'mock' | 'quantum-engine';
  version: string;
  elapsedMs: number;
}

/**
 * Execute quantum evaluation using the local quantum-inspired engine.
 * In the future, this can be replaced by a real quantum compute backend.
 */
export async function executeQuantumEvaluation(
  request: QuantumEvaluationRequest
): Promise<QuantumEvaluationResult> {
  const startedAt = Date.now();

  // Simulate a short computation delay for the mock quantum executor.
  await new Promise((resolve) => setTimeout(resolve, 12));

  const metrics = evaluateWithQuantumArchitecture({
    argument: request.argument,
    transcriptLength: request.transcriptLength,
    judgeId: request.judgeId,
  });

  return {
    metrics,
    isMock: true,
    source: 'quantum-engine',
    version: '0.1.0',
    elapsedMs: Date.now() - startedAt,
  };
}
