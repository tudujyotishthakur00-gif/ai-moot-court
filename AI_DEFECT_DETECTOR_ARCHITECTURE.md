# Quantum-Enhanced AI Procedural Defect Detector

## 1. Overview

This document outlines the architecture of the AI Procedural Defect Detector, a system that combines a Large Language Model (LLM) with a quantum-inspired probabilistic scoring layer to perform advanced analysis of legal documents.

The system is designed to identify procedural defects in filings like plaints, affidavits, and petitions, and then provide a sophisticated risk assessment based on the findings.

## 2. Architecture

The engine resides in the `lib/ai-defect-detector/` directory and follows a two-stage pipeline:

1.  **AI Analysis Stage**: An LLM (Gemini), prompted to act as an expert Senior Registry Clerk, performs the initial scan of the document. It identifies defects and returns them in a structured JSON format. This is handled by the `aiOrchestrator.ts`.

2.  **Quantum Scoring Stage**: The defects identified by the AI are then fed into a "Quantum Analyzer" (`quantumAnalyzer.ts`). This service does not use a real quantum computer but applies quantum-inspired principles to the classical data. It calculates a `proceduralConfidence` score and a `filingProbability` score based on the number and severity of the defects, simulating a probabilistic assessment of the document's quality.

The entire process is managed by the `AIDefectDetector` class in `detector.ts`, which serves as the main public interface for the module.

### Core Components:

-   **`types.ts`**: Defines the core data structures, including `DocumentType`, `DefectSeverity`, `DetectedDefect`, and the final `AIDefectAnalysisResult`.
-   **`aiOrchestrator.ts`**: Contains the system prompt and logic for interacting with the Gemini API to get a structured JSON output of defects.
-   **`quantumAnalyzer.ts`**: Contains the logic for calculating the probabilistic `proceduralConfidence` and `filingProbability` scores from the AI's findings.
-   **`detector.ts`**: The main class that orchestrates the two-stage analysis pipeline.
-   **`app/api/defects/analyze/route.ts`**: The API endpoint that exposes this functionality to the frontend.

## 3. How to Use

The system is exposed via a simple API endpoint. To analyze a document, send a POST request to `/api/defects/analyze`.

**Request Body:**

```json
{
  "documentType": "Plaint",
  "documentText": "The full text of the legal document to be analyzed..."
}
```

**Successful Response (200 OK):**

```json
{
  "defects": [
    {
      "defectType": "Defective Verification Clause",
      "description": "The verification clause is incomplete...",
      "severity": "High",
      "recommendation": "Amend the verification clause to state...",
      "citation": "CPC Order VI, Rule 15"
    }
  ],
  "proceduralConfidence": 0.65,
  "filingProbability": 0.065,
  "rawAIOutput": "..."
}
```

## 4. Roadmap

1.  **Frontend Integration**: Create a "Filing Scrutiny" UI where a user can paste document text, select its type, and see the `AIDefectAnalysisResult` displayed in a clear, user-friendly format.
2.  **Deeper Quantum Entanglement**: The `quantumAnalyzer` can be enhanced to model "semantic entanglement" between defects. For example, the presence of a `JURISDICTION_DEFECT` could probabilistically increase the chance of the AI also flagging a `LIMITATION_ISSUE`, even if the AI's confidence was initially low.
3.  **Integration with `CourtFile`**: The results of the analysis can be stored as part of the `QuantumCourtFile` for a given case, creating a persistent record of all procedural issues.

This system provides a powerful, AI-driven tool for procedural analysis, ready for integration into the broader simulator.