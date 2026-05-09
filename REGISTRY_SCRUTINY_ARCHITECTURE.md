# Quantum-Enhanced Registry Scrutiny Engine

## 1. Overview

This document outlines the architecture of the Quantum-Enhanced Registry Scrutiny Engine. This system simulates the process of a court registry examining a new case filing for procedural defects. It uses quantum-inspired principles to model the probabilistic and interconnected nature of finding errors in legal documents.

Instead of a simple checklist, the engine performs a parallel, probabilistic evaluation to produce a realistic "objection sheet" and a set of risk scores.

## 2. Core Concepts

-   **Procedural Rule Graph**: The engine's logic is based on a `PROCEDURAL_RULE_GRAPH`. This graph defines all known defect types, their base probability of occurring, and their "entanglement" with other defects.

-   **Entangled Defects**: The system models the real-world observation that certain errors cluster together. For example, a poorly formatted document (`IMPROPER_FORMATTING`) is more likely to also be missing annexures (`MISSING_ANNEXURES`). The engine simulates this by increasing the probability of finding one defect if an "entangled" defect has already been found.

-   **Filing Entropy**: Before checking for defects, the engine calculates a `filingEntropyScore` for the submitted documents. This score, derived from factors like document length and contextual complexity (from the `QuantumCourtFile`), represents the filing's inherent "messiness." A higher entropy score increases the base probability of all defects, simulating how a complex or rushed filing is more prone to errors.

-   **Parallel Scrutiny & Measurement**: The `runParallelScrutiny` function simulates a registry officer checking for all defects at once. It calculates the final probability for each potential defect—after applying entropy and entanglement—and then uses a random "measurement" to determine if the defect is officially flagged on the objection sheet.

## 3. Architecture

The engine resides in the `lib/registry-scrutiny/` directory and is composed of four main parts:

-   **`types.ts`**: Defines the core data structures, including `FilingDefectType`, `ScrutinyObjection`, and the final `ScrutinyResult`.
-   **`rules.ts`**: Contains the `PROCEDURAL_RULE_GRAPH`, which is the single source of truth for defect definitions and their relationships.
-   **`engine.ts`**: The low-level simulation library. It contains functions for calculating `filingEntropy` and running the `runParallelScrutiny` process.
-   **`scrutinyManager.ts`**: Implements the `RegistryScrutinyManager` class. This is the high-level orchestrator that takes a `QuantumCourtFile` and returns a complete `ScrutinyResult`.

## 4. How to Use

The `RegistryScrutinyManager` is the primary entry point.

```typescript
import { RegistryScrutinyManager } from '@lib/registry-scrutiny';
import { QuantumCourtFile } from '@lib/court-file';

// 1. Assume you have a populated QuantumCourtFile instance
const courtFile = new QuantumCourtFile('CIVIL-2024-305');
// ...add pleadings and other documents to the courtFile...

// 2. Initialize the scrutiny manager
const scrutinyManager = new RegistryScrutinyManager();

// 3. Run the scrutiny process
const result = scrutinyManager.scrutinizeFiling(courtFile);

// 4. Analyze the results
console.log(`Decision: ${result.decision}`);
console.log(`Filing Risk Score: ${(result.filingRiskScore * 100).toFixed(1)}%`);
console.log(`Procedural Confidence: ${(result.proceduralConfidenceScore * 100).toFixed(1)}%`);

if (result.decision === 'Defective') {
  console.log('--- OBJECTION SHEET ---');
  result.objectionSheet.objections.forEach(obj => {
    console.log(`- [${obj.defectType}]: ${obj.description}`);
    console.log(`  Reasoning: ${obj.reasoning}`);
  });
}
```

## 5. Roadmap

1.  **Frontend Integration**:
    -   Create a "Registry Dashboard" UI component that displays the `ScrutinyResult`.
    -   Visualize the `objectionSheet` in a clear, formatted list.
    -   Use the `filingRiskScore` and `proceduralConfidenceScore` to power progress bars or probability indicators.
2.  **State Machine Integration**: The `LitigationStateMachine` can use the `ScrutinyResult`. If the `decision` is 'Defective', the state machine should transition to the `DEFECTS` stage. If 'Accepted', it transitions to `REGISTERED`.
3.  **Deeper Entanglement**: The rules in `rules.ts` can be expanded with more complex entanglement logic based on a wider range of data from the `QuantumCourtFile`.