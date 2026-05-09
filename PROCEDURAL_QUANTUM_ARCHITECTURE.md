# Quantum-Enhanced Procedural Timeline Engine

## 1. Overview

This document details the architecture of the Quantum-Enhanced Procedural Timeline Engine, a sophisticated simulation layer built on top of the classical `LitigationStateMachine`. This engine uses quantum-inspired principles—simulated in TypeScript—to model the probabilistic and uncertain nature of legal proceedings.

Instead of a single, linear path, this engine generates a rich timeline of events and predicts multiple potential future paths, each with a calculated probability.

## 2. Core Concepts

The engine simulates the following quantum-inspired concepts:

-   **Superposition**: A case's future is not a single determined path but a combination of multiple possible procedural paths. The `predictFuturePaths` method models this by showing several potential outcomes (e.g., from `ADMISSION`, the case could be in a superposition of `NOTICE` and `CLOSED`).

-   **Entanglement**: The outcome of one procedural event can instantly influence the probabilities of a future, dependent event. For example, a highly contentious `ADMISSION` hearing (measured by high entropy) might "entangle" with the `ISSUES` stage, increasing the probability of complex issues being framed.

-   **Measurement**: When a procedural step actually occurs (e.g., the user triggers the move to the `NOTICE` stage), the superposition "collapses" into a single, definite state, which is then added to the main timeline.

-   **Procedural Entropy**: A metric calculated for each event that quantifies the uncertainty of what comes next. A stage like `SCRUTINY`, which can branch to `REGISTERED` or `DEFECTS`, has higher entropy than a linear stage like `FILED`, which can only go to `SCRUTINY`.

## 3. Architecture

The engine resides in the `lib/procedural-quantum/` directory and consists of three main parts:

-   **`types.ts`**: Defines the core data structures:
    -   `TimelineEvent`: A single event in the case history, enriched with properties like `quantumWeight` (probability) and `proceduralEntropyScore`.
    -   `QuantumStateVector`: A simulation of a qubit's state, used to model the probabilities of binary outcomes (e.g., pass/fail).
    -   `ProceduralPath`: Represents a predicted sequence of future events.

-   **`engine.ts`**: The low-level simulation library. It contains pure functions for calculating entropy, simulating entanglement, and determining the probabilities of the next states. This is the "quantum-inspired backend service layer" simulated in TypeScript.

-   **`timelineManager.ts`**: A high-level class that orchestrates the simulation. It uses the classical `LitigationStateMachine` to manage the definite path and the `engine` to calculate quantum metrics and predict future paths.

## 4. How to Use

The `ProceduralTimelineManager` is the main entry point.

```typescript
import { ProceduralTimelineManager, LitigationStage } from '@lib/procedural-quantum';

// Initialize the manager for a specific case
const manager = new ProceduralTimelineManager('Writ-2024-001');

// Advance the case through its lifecycle
manager.advance(); // Moves to FILED
manager.advance(); // Moves to SCRUTINY

// At any point, you can view the definite timeline
console.log(manager.timeline);
/*
  [
    { stage: 'DRAFTING', quantumWeight: 1, proceduralEntropyScore: 0 },
    { stage: 'FILED', quantumWeight: 1, proceduralEntropyScore: 0 },
    { stage: 'SCRUTINY', quantumWeight: 1, proceduralEntropyScore: 0.46 }
  ]
*/

// Predict potential futures from the current stage (SCRUTINY)
const futurePaths = manager.predictFuturePaths();
console.log(futurePaths);
/*
  [
    { path: [{ stage: 'REGISTERED', ... }], overallProbability: 0.9 },
    { path: [{ stage: 'DEFECTS', ... }], overallProbability: 0.1 }
  ]
*/
```

## 5. Roadmap to True Quantum Integration

This architecture is designed for future extension.

1.  **Python Quantum Service**: The functions within `engine.ts` can be reimplemented in a Python service using libraries like `Qiskit` or `Cirq`. The `timelineManager` would then call this service via an API instead of using the local TypeScript simulation.

2.  **Database Persistence (PostgreSQL)**: The `TimelineEvent` objects can be stored in a `timeline_events` table in a PostgreSQL database. The `ProceduralTimelineManager` would be updated to read from and write to this database, providing persistence for case histories.

3.  **Frontend Visualization**: The data structures (`TimelineEvent`, `ProceduralPath`) are ready to be consumed by frontend components to build the requested visualizations, such as:
    -   A main timeline showing the definite path.
    -   A branching graph showing the predicted `ProceduralPath[]`.
    -   A heatmap where the color of each stage is determined by its `proceduralEntropyScore`.

This foundational implementation provides a powerful, simulated quantum engine that is immediately usable and perfectly positioned for future evolution into a true hybrid classical-quantum system.