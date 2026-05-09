/**
 * @file Implements the main AIDefectDetector class.
 */

import { analyzeDocumentWithAI } from './aiOrchestrator';
import { calculateQuantumScores } from './quantumAnalyzer';
import { AIDefectAnalysisResult, DocumentType } from '@lib/ai-defect-detector/types';

/**
 * Orchestrates the end-to-end process of AI-driven procedural defect detection.
 */
export class AIDefectDetector {
  /**
   * Analyzes a document using an LLM for defect identification, then applies
   * a quantum-inspired scoring model to the results.
   * @param documentText The text of the document to analyze.
   * @param documentType The type of the document.
   * @returns A promise that resolves to a comprehensive analysis result.
   */
  public async analyze(documentText: string, documentType: DocumentType): Promise<AIDefectAnalysisResult> {
    // Step 1: Get the initial defect analysis from the AI orchestrator.
    const { defects, rawAIOutput } = await analyzeDocumentWithAI(documentText, documentType);

    // Step 2: Pass the AI's findings to the quantum analyzer for probabilistic scoring.
    const { proceduralConfidence, filingProbability } = calculateQuantumScores(defects);

    // Step 3: Combine the results into the final analysis object.
    return {
      defects,
      proceduralConfidence,
      filingProbability,
      rawAIOutput,
    };
  }
}