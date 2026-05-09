# Quantum-Enhanced Judicial Personality Simulation Engine

## 1. Overview

This document outlines the architecture of the Judicial Personality Simulation Engine. This system uses quantum-inspired principles to create adaptive AI judges with distinct, probabilistic behavioral models.

Instead of having a single, monolithic AI judge, this engine allows for the simulation of different judicial temperaments (e.g., a "Strict Procedural" judge vs. a "Constitutional Liberal"), each of whom reacts differently to the same courtroom events.

## 2. Core Concepts

-   **Behavioral Probability Matrix**: The foundation of the system is a `BEHAVIORAL_PROBABILITY_MATRIX`. This matrix defines the baseline personality traits for each judge type, such as their focus on procedure, their patience, and their skepticism.

-   **Dynamic Reasoning States**: A judge's behavior is not static. The `calculateDynamicBehavior` function takes a judge's baseline personality and the current `CourtroomInteractionState` (e.g., quality of the lawyer's argument, time elapsed) to produce a *dynamic* behavior profile for that specific moment in the hearing.

-   **Entangled Courtroom Interactions**: The system simulates "entanglement" by linking the lawyer's actions to the judge's state. A high-quality argument can dynamically increase a judge's patience and lower their skepticism. Conversely, a long, rambling argument will decrease their patience, especially for a "Delay-Intolerant" judge.

-   **Probabilistic Judicial Behavior**: When it's time for the judge to speak, the engine doesn't pick a response from a list. Instead, `generateProbabilisticObservation` uses the judge's dynamic behavioral state to create a probability distribution over different types of actions (e.g., ask a procedural question, probe a constitutional point, express impatience). This makes the judge's behavior feel more natural and less predictable.

## 3. Architecture

The engine resides in the `lib/judicial-personality/` directory and is composed of four main parts:

-   **`types.ts`**: Defines the core data structures, including `JudicialPersonalityType`, `JudicialBehavior`, and `CourtroomInteractionState`.
-   **`behaviorMatrix.ts`**: Contains the `BEHAVIORAL_PROBABILITY_MATRIX`, the single source of truth for the baseline personalities of each judge type.
-   **`engine.ts`**: The "Quantum Judicial Reasoning Engine." This contains the low-level functions for calculating the dynamic behavior and generating probabilistic observations.
-   **`manager.ts`**: Implements the `JudicialPersonalityManager` class, a high-level orchestrator for simulating a single judge's personality.

The entire simulation is exposed via a cloud-based API endpoint at `/api/judge/observe`.

## 4. How to Use

The system is designed to be called from other parts of the application (like the main courtroom page or the `useStreamingJudge` hook) via its API.

**Request to `/api/judge/observe`:**

```json
{
  "personalityType": "STRICT_PROCEDURAL",
  "interactionState": {
    "litigationStage": "ARGUMENTS",
    "argumentQuality": 0.8,
    "timeElapsedSeconds": 180,
    "proceduralEntropy": 0.5
  }
}
```

**Successful Response (200 OK):**

```json
{
  "observationType": "ProceduralQuestion",
  "text": "Counsel, let us turn to the procedural aspects. Is this the correct forum?",
  "behavioralState": {
    "proceduralFocus": 0.92,
    "constitutionalFocus": 0.2,
    "evidentiaryFocus": 0.3,
    "patience": 0.52,
    "skepticism": 0.65
  }
}
```

## 5. Roadmap

1.  **LLM Integration**: The placeholder `text` in the `JudicialObservation` should be used to construct a specific, targeted prompt for the main LLM (Gemini). For example, if the `observationType` is `ConstitutionalProbe`, the prompt to Gemini would be: "You are a constitutional liberal judge. Ask a probing question about how the counsel's argument squares with the core tenets of Article 14."
2.  **Frontend Integration**: The `useStreamingJudge` hook should be refactored to first call this new API to determine the *type* of question to ask before calling the LLM to generate the final text.
3.  **Deeper Entanglement**: The `CourtroomInteractionState` can be enriched with more data, such as the history of objections or the specific legal precedents cited, to create even more complex and realistic behavioral models.

This system provides a powerful, modular, and scalable foundation for creating truly adaptive and believable AI judicial personalities.