'use client';

import { useState, useCallback } from 'react';

export interface ClerkAnalysisResult {
  decision: 'accepted' | 'rejected';
  feedback: string[];
}

export interface ClerkAnalysisHookResult {
  analysis: ClerkAnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  analyzeArgument: (argument: string) => Promise<ClerkAnalysisResult | null>;
  resetClerk: () => void;
}

export function useClerkAnalysis(): ClerkAnalysisHookResult {
  const [analysis, setAnalysis] = useState<ClerkAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeArgument = useCallback(async (argument: string): Promise<ClerkAnalysisResult | null> => {
    setIsLoading(true);
    setError(null);
    // We are intentionally NOT setting analysis to null here.
    // The previous analysis result can remain visible until the new one arrives.
    // This prevents the UI from flashing and provides a better user experience.
    // The calling component can use `resetClerk` to clear the panel explicitly if needed.

    try {
      const response = await fetch('/api/clerk/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ argument }),
      });

      const result: ClerkAnalysisResult & { error?: string } = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Clerk analysis failed with status ${response.status}`);
      }

      setAnalysis(result);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      console.error('Clerk analysis error:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetClerk = useCallback(() => {
    setAnalysis(null);
    setIsLoading(false);
    setError(null);
  }, []);

  return { analysis, isLoading, error, analyzeArgument, resetClerk };
}