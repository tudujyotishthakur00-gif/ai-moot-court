export interface QuantumEvaluationPayload {
  argument: string;
  transcriptLength: number;
  judgeId?: string;
}

export interface QuantumEvaluationResponse {
  metrics: {
    clarityBoost: number;
    structureBoost: number;
    precedentBoost: number;
    presenceBoost: number;
    efficiencyMultiplier: number;
  };
  isMock: boolean;
  source: string;
  version: string;
  elapsedMs: number;
}

export async function evaluateQuantumBackend(
  payload: QuantumEvaluationPayload
): Promise<QuantumEvaluationResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5-second timeout

  try {
    const response = await fetch('/api/quantum/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = (await response.json()) as QuantumEvaluationResponse & { error?: string };

    if (!response.ok) {
      throw new Error(data.error || 'Quantum evaluation failed');
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Quantum evaluation timed out after 5 seconds.');
    }
    // Re-throw other network errors or JSON parsing errors
    throw error;
  }
}
