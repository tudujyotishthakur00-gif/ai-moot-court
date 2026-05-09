# Quantum-Enhanced Role & Permission System

## 1. Overview

This document details the architecture of the Quantum-Enhanced Role and Permission System. This system moves beyond traditional, static Role-Based Access Control (RBAC) by using quantum-inspired principles to model the dynamic, probabilistic, and context-sensitive nature of authority within a legal proceeding.

A role's ability to perform an action is not a simple boolean (`true`/`false`) but a probability that changes based on the current `LitigationStage` and other "entangled" events in the case.

## 2. Core Concepts

-   **Probabilistic Authority**: Instead of static permissions, each role has a *probabilistic authority* to perform an action, represented as a number between 0 and 1. A Judge's authority to deliver a judgment is near 0 at the `DRAFTING` stage but approaches 1 during the `ARGUMENTS` stage.

-   **Classical Foundation**: The system is built on a classical `PROCEDURAL_AUTHORITY_MATRIX` which defines the "rules as written." An action with no classical basis has a probability of 0.

-   **Entangled Permissions**: The system simulates entanglement by allowing context to dynamically alter probabilities. For example, if a party files a defective document, their authority to perform other filing actions is temporarily reduced, demonstrating a dependency between procedural events.

-   **Permission Superposition**: For any given role and case stage, the system can calculate the entire "superposition" of possible actions—a map of every potential action and its corresponding probability.

-   **Measurement**: A permission check involves "measuring" the probability against a threshold (e.g., 50%). If the probability exceeds the threshold, the action is considered `isAllowed`.

## 3. Architecture

The engine resides in the `lib/quantum-rbac/` directory and is composed of three main parts:

-   **`types.ts`**: Defines the core enums (`LitigationRole`, `ProceduralAction`) and interfaces (`PermissionResult`).
-   **`policyEngine.ts`**: Contains the classical `PROCEDURAL_AUTHORITY_MATRIX` and the `calculateProbabilisticAuthority` function, which applies quantum-inspired rules to derive a final probability. This acts as the "Quantum Policy Engine."
-   **`permissionResolver.ts`**: Implements the `PermissionResolver` class, which is the main public interface for the system. It uses the policy engine to perform permission checks and get action superpositions.

## 4. How to Use

The `PermissionResolver` is the primary entry point for checking permissions.

```typescript
import { PermissionResolver, LitigationRole, ProceduralAction, LitigationStage } from '@lib/quantum-rbac';

// 1. Initialize the resolver with the current case state.
const currentStage = LitigationStage.ARGUMENTS;
const resolver = new PermissionResolver(currentStage);

// 2. Check a specific permission. This performs a "measurement".
const canJudgeDeliverJudgment = resolver.check(LitigationRole.JUDGE, ProceduralAction.DELIVER_JUDGMENT);

console.log(canJudgeDeliverJudgment.isAllowed); // true (since probability 0.8 > 0.5 threshold)
console.log(canJudgeDeliverJudgment.probability); // 0.8
console.log(canJudgeDeliverJudgment.reason); // "Action 'DELIVER_JUDGMENT'... has a 80% probability..."

// 3. Check an impossible action.
const canCounselDeliverJudgment = resolver.check(LitigationRole.PLAINTIFF_COUNSEL, ProceduralAction.DELIVER_JUDGMENT);

console.log(canCounselDeliverJudgment.isAllowed); // false
console.log(canCounselDeliverJudgment.probability); // 0

// 4. Get the "superposition" of all possible actions for a role.
const counselActions = resolver.getPermissionSuperposition(LitigationRole.PLAINTIFF_COUNSEL);

console.log(counselActions);
/*
  Map {
    'PRESENT_ARGUMENT' => 1,
    'RAISE_OBJECTION' => 1
  }
*/
```

## 5. Roadmap

This foundational system is ready for integration and expansion.

1.  **API Routes**: Create API endpoints like `POST /api/permissions/check` and `GET /api/permissions/superposition` that use the `PermissionResolver` to provide authorization checks to the frontend.
2.  **Frontend Integration**: UI elements (e.g., buttons for actions) can be enabled or disabled based on the `isAllowed` result from the permission check. The `probability` can be used to style the button (e.g., fully opaque if probability is 1, slightly transparent if it's lower).
3.  **Deeper Entanglement**: The `caseContext` can be expanded to include more complex state from the `ProceduralTimelineManager`, creating more sophisticated and realistic entanglement rules.