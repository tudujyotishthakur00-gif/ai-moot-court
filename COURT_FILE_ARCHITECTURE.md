# Quantum-Enhanced CourtFile Architecture

## 1. Overview

This document outlines the architecture of the `QuantumCourtFile`, a procedural litigation file system that uses quantum-inspired principles to create a dynamic, context-aware data layer. It goes beyond a simple document repository by simulating relationships between filings and predicting future procedural outcomes.

This system is designed to be the central data hub for a single case, providing the foundation for advanced AI analysis and simulation.

## 2. Core Concepts

-   **Context Entanglement**: Every document (like a `Pleading` or `Evidence`) has a simulated "semantic vector." When a new document is added, the system calculates its correlation, or "entanglement," with all other documents in the file. A strong correlation suggests a direct response or rebuttal, creating a contextual link that the AI can use. This is managed by the `contextEntanglementGraph`.

-   **Parallel Procedural Possibility Trees**: The system doesn't just know the case's past; it actively predicts its future. The `proceduralPossibilityTree` is a data structure that branches out from the current `LitigationStage`, showing all potential next steps and their probabilities, creating a "superposition" of possible futures.

-   **Semantic Retrieval Foundation**: By generating a `semanticVector` for each document, the architecture is prepared for integration with a vector database like PostgreSQL with `pgvector`. This will enable powerful semantic search capabilities (e.g., "find all evidence related to the concept of 'procedural fairness'").

-   **Multi-dimensional Case Mapping**: The `caseRelationshipVector` is a placeholder for a future feature where the system can map the current case's vector against a library of other cases, identifying similar landmark cases or procedural patterns.

## 3. Architecture

The engine resides in the `lib/court-file/` directory and is composed of three main parts:

-   **`types.ts`**: Defines the rich interfaces for all document types (`Pleading`, `Evidence`, `CourtOrder`, etc.) and the core `CourtFile` and `QuantumProceduralState` structures.

-   **`quantumContextProcessor.ts`**: This is the simulated "quantum backend service." It contains pure functions for generating semantic vectors (`generateSemanticVector`), calculating the correlation between them (`calculateEntanglement`), and building the procedural prediction tree (`buildPossibilityTree`).

-   **`courtFile.ts`**: Implements the `QuantumCourtFile` class. This class is the primary public interface. It manages the collection of all documents and orchestrates calls to the `quantumContextProcessor` to update the `QuantumProceduralState` whenever the file changes.

## 4. How to Use

The `QuantumCourtFile` class is the main entry point for managing a case file.

```typescript
import { QuantumCourtFile, LitigationStage } from '@lib/court-file';

// 1. Initialize a new CourtFile for a case
const courtFile = new QuantumCourtFile('CIVIL-2024-305');

// 2. Add documents to the file.
// The system automatically generates a semantic vector and updates the entanglement graph.
courtFile.addPleading({
  caseId: 'CIVIL-2024-305',
  title: 'Plaint',
  filedBy: 'Petitioner',
  timestamp: new Date(),
  type: 'Plaint',
  content: 'The plaintiff alleges a violation of contract...',
});

courtFile.addPleading({
  caseId: 'CIVIL-2024-305',
  title: 'Written Statement',
  filedBy: 'Respondent',
  timestamp: new Date(),
  type: 'Written Statement',
  content: 'The respondent denies any violation of contract and provides counter-claims...',
});

// 3. Advance the procedural stage
courtFile.advanceStage(LitigationStage.PLEADINGS);

// 4. Access the full file state, including the quantum-inspired properties
const currentState = courtFile.getFileState();

// View the entanglement graph (simplified view)
console.log(currentState.quantumState.contextEntanglementGraph);

// View the predicted future paths
console.log(currentState.quantumState.proceduralPossibilityTree.children);
/*
  [
    { stage: 'ISSUES', probability: 1, ... }
  ]
*/
```

## 5. Roadmap

1.  **Database Integration (PostgreSQL + pgvector)**:
    -   Create tables for each document type (`pleadings`, `evidence`, etc.) with a `vector` column of type `vector(128)`.
    -   Modify the `QuantumCourtFile` class to be an abstraction layer that reads from and writes to these tables instead of an in-memory state.
    -   Replace `calculateEntanglement` with a SQL query that uses the `<=>` (cosine distance) operator for efficient similarity searches.
2.  **Python Microservice**:
    -   The `generateSemanticVector` function can be replaced by an API call to a Python service that uses a real sentence-transformer model to generate high-quality embeddings.
3.  **Frontend Integration**: The `CourtFile` state can be fetched and displayed in a new UI, allowing users to browse all case documents, view the entanglement graph visually, and explore the predicted procedural timelines.