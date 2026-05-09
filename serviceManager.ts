/**
 * @file High-level orchestrator for the summons and service simulation.
 * Manages the ServiceDeliveryGraph and interacts with the quantum engine.
 */

import {
  ServiceDeliveryGraph,
  ServiceAttempt,
  ServiceOutcomeState,
  PredictedStrategyOutcome,
} from './types';
import {
  calculateServiceEntropy,
  calculateServiceProbabilities,
  simulateParallelRetrySimulations,
} from './engine';

const createServiceAttemptId = () =>
  `service-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Manages the lifecycle of serving a summons to a single party in a case.
 */
export class SummonsServiceManager {
  private graph: ServiceDeliveryGraph;

  /**
   * Initializes the manager for a specific party in a case.
   * @param caseId The ID of the case.
   * @param partyId The ID of the party to be served.
   */
  constructor(caseId: string, partyId: string) {
    this.graph = {
      caseId,
      partyId,
      attempts: [],
      predictedOutcomes: [],
      finalStatus: ServiceOutcomeState.PENDING,
    };
  }

  /**
   * Records the outcome of a service attempt and updates the graph.
   * @param outcome The result of the service attempt.
   * @param report A textual description of what happened.
   * @param method The method used for the attempt.
   * @param address The address where the attempt was made.
   * @returns The ID of the newly created service attempt record.
   */
  public recordAttempt(
    outcome: ServiceOutcomeState,
    report: string,
    method: string,
    address: string
  ): string {
    if (this.graph.finalStatus !== ServiceOutcomeState.PENDING) {
      throw new Error('Service process is already complete for this party.');
    }

    const probabilities = Object.values(calculateServiceProbabilities(this.graph.attempts));
    const serviceEntropy = calculateServiceEntropy(probabilities);

    const newAttempt: ServiceAttempt = {
      attemptId: createServiceAttemptId(),
      partyId: this.graph.partyId,
      method,
      address,
      attemptDate: new Date(),
      outcome,
      report,
      serviceEntropy,
    };

    this.graph.attempts.push(newAttempt);

    if (outcome === ServiceOutcomeState.SERVED || outcome === ServiceOutcomeState.SUBSTITUTED_SERVICE) {
      this.graph.finalStatus = outcome;
      this.graph.predictedOutcomes = []; // No more predictions needed.
    } else {
      // If failed, predict next steps.
      this.graph.predictedOutcomes = this.predictNextSteps();
    }

    return newAttempt.attemptId;
  }

  /**
   * Calls the quantum engine to generate and simulate possible next steps.
   * @returns An array of predicted outcomes for different strategies.
   */
  private predictNextSteps(): PredictedStrategyOutcome[] {
    return simulateParallelRetrySimulations(this.graph);
  }

  /**
   * Generates a template for an affidavit of service based on the final successful attempt.
   * @returns A string containing the affidavit text, or an error message.
   */
  public generateAffidavit(): string {
    if (this.graph.finalStatus !== ServiceOutcomeState.SERVED && this.graph.finalStatus !== ServiceOutcomeState.SUBSTITUTED_SERVICE) {
      return 'Affidavit cannot be generated: Service is not yet complete.';
    }

    const finalAttempt = this.graph.attempts.find(
      a => a.outcome === this.graph.finalStatus
    );

    if (!finalAttempt) {
      return 'Error: Could not find the final successful service attempt.';
    }

    return `
      AFFIDAVIT OF SERVICE

      Case ID: ${this.graph.caseId}
      Party Served: ${this.graph.partyId}

      I, the undersigned, do hereby affirm under penalty of perjury that on ${finalAttempt.attemptDate.toDateString()}:

      1. I attempted to serve a summons and associated legal documents to the party named above.
      2. The service was completed at the following address: ${finalAttempt.address}.
      3. The method of service was: ${finalAttempt.method}.
      4. The outcome of the service was: ${finalAttempt.outcome}.

      Process Server's Report:
      ${finalAttempt.report}

      _________________________
      Signature
    `;
  }

  /**
   * Returns the current state of the service delivery graph.
   * @returns The complete ServiceDeliveryGraph object.
   */
  public getDeliveryGraph(): ServiceDeliveryGraph {
    return { ...this.graph };
  }
}
