# Litigation Case State Machine

## 1. Overview

This document outlines the architecture and usage of the `LitigationStateMachine`, a core component of the AI Moot Court Simulator designed to manage the procedural lifecycle of a legal case. It enforces the correct sequence of stages based on realistic Indian court procedures, preventing invalid procedural jumps and maintaining a complete history of the case's progression.

The entire logic is encapsulated within the `lib/litigation/` directory, providing a clean, modular, and testable architecture.

---

## 2. Architecture

The state machine is composed of three main files:

-   **`lib/litigation/types.ts`**: Defines the `LitigationStage` enum, which lists all 17 possible procedural stages, and the `CaseState` interface.
-   **`lib/litigation/transitions.ts`**: Contains the `VALID_TRANSITIONS` map. This is the single source of truth that defines the valid "next" stages for any given stage.
-   **`lib/litigation/stateMachine.ts`**: Implements the `LitigationStateMachine` class, which uses the types and transition rules to manage the state of a case.

### Procedural Flow

The state machine follows this general procedural path:

`DRAFTING` → `FILED` → `SCRUTINY` → `REGISTERED` / `DEFECTS` → `ADMISSION` → `NOTICE` → `SERVICE` → `PLEADINGS` → `ISSUES` → `EVIDENCE` → `ARGUMENTS` → `JUDGMENT` → `DECREE` / `APPEAL` → `EXECUTION` → `CLOSED`

---

## 3. How to Use

### Importing

Import the necessary components from the barrel file:

```typescript
import { LitigationStateMachine, LitigationStage } from '@lib/litigation';
```

### Initialization

Create a new state machine for a case. You can start at the default `DRAFTING` stage or any other valid stage.

```typescript
const caseId = 'PIL-2024-101';
const caseStateMachine = new LitigationStateMachine(caseId);

console.log(caseStateMachine.getCurrentStage()); // Output: DRAFTING
```

### Moving to the Next Stage

Use `moveToNextStage()` for linear progressions or `moveToStage()` for explicit transitions, especially where branching is possible.

```typescript
// Linear progression
caseStateMachine.moveToNextStage(); // Moves from DRAFTING to FILED
console.log(caseStateMachine.getCurrentStage()); // Output: FILED

caseStateMachine.moveToNextStage(); // Moves from FILED to SCRUTINY
console.log(caseStateMachine.getCurrentStage()); // Output: SCRUTINY

// Branching progression (from SCRUTINY)
// Let's say the filing has defects.
caseStateMachine.moveToStage(LitigationStage.DEFECTS, { reason: 'Improper court fee paid.' });
console.log(caseStateMachine.getCurrentStage()); // Output: DEFECTS

// After curing defects, it goes back to scrutiny.
caseStateMachine.moveToNextStage();
console.log(caseStateMachine.getCurrentStage()); // Output: SCRUTINY

// Now, let's say it passes scrutiny.
caseStateMachine.moveToStage(LitigationStage.REGISTERED);
console.log(caseStateMachine.getCurrentStage()); // Output: REGISTERED
```

### Transition Validation

The state machine will throw an error if you attempt an invalid procedural jump.

```typescript
try {
  // This is an invalid jump
  caseStateMachine.moveToStage(LitigationStage.JUDGMENT);
} catch (error) {
  console.error(error.message);
  // Output: Invalid procedural jump: Cannot transition from REGISTERED to JUDGMENT.
}

// You can also check for validity beforehand.
const canJumpToJudgment = caseStateMachine.canTransitionTo(LitigationStage.JUDGMENT);
console.log(canJumpToJudgment); // Output: false
```