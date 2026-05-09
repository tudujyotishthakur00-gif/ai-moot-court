/**
 * @file Implements the RefilingWorkflowManager class.
 */

interface ScrutinyResult {
  objectionSheet: {
    objections: any[];
  };
}

import { FilingEvolutionGraph, FilingVersion, RefilingOutcome } from 'types';

/**
 * Manages the entire refiling workflow for a single case filing,
 * tracking its evolution and predicting outcomes of correction pathways.
 */
export class RefilingWorkflowManager {
  private graph: FilingEvolutionGraph;

  /**
   * Initializes the workflow with the result of the first scrutiny.
   * @param filingId A unique ID for the filing being tracked.
   * @param initialScrutinyResult The result from the RegistryScrutinyManager.
   */
  constructor(filingId: string, initialScrutinyResult: ScrutinyResult) {
    const initialVersion: FilingVersion = {
      version: 1,
      timestamp: new Date(),
      defectsFound: initialScrutinyResult.objectionSheet.objections,
    };

    this.graph = {
      filingId,
      versions: [initialVersion],
      predictedOutcomes: [],
    };

    // If there are defects, immediately predict the outcomes of refiling.
    if (initialVersion.defectsFound.length > 0) {
      // This can run in the background without being awaited in the constructor.
      // A real application might show a loading state on the UI.
      this.predictNextOutcomes();
    }
  }

  /**
   * Runs the parallel outcome simulation for the current set of defects.
   * This now calls the cloud-based API endpoint to offload computation.
   */
  private async predictNextOutcomes(): Promise<void> {
    const currentVersion = this.graph.versions[this.graph.versions.length - 1];
    if (currentVersion && currentVersion.defectsFound.length > 0) {
      try {
        const response = await fetch('/api/refiling/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ defects: currentVersion.defectsFound }),
        });
        if (!response.ok) {
          throw new Error(`API call to refiling prediction service failed with status ${response.status}`);
        }
        const outcomes: RefilingOutcome[] = await response.json();
        this.graph.predictedOutcomes = outcomes;
      } catch (error) {
        console.error('Failed to fetch refiling predictions from cloud service:', error);
        this.graph.predictedOutcomes = []; // Clear outcomes on failure to indicate an error state.
      }
    } else {
      this.graph.predictedOutcomes = [];
    }
  }

  /**
   * Simulates a refiling attempt by choosing a correction pathway and providing the new scrutiny result.
   * @param pathwayId The ID of the chosen correction pathway.
   * @param newScrutinyResult The result of scrutinizing the newly filed version.
   */
  public async applyCorrectionAndRefile(pathwayId: string, newScrutinyResult: ScrutinyResult): Promise<void> {
    const chosenOutcome = this.graph.predictedOutcomes.find((o) => o.pathway.pathwayId === pathwayId);
    if (!chosenOutcome) throw new Error(`Pathway with ID '${pathwayId}' not found.`);

    const currentVersion = this.graph.versions[this.graph.versions.length - 1];
    currentVersion.correctionPathway = chosenOutcome.pathway;

    const newVersion: FilingVersion = { version: this.graph.versions.length + 1, timestamp: new Date(), defectsFound: newScrutinyResult.objectionSheet.objections };
    this.graph.versions.push(newVersion);
    await this.predictNextOutcomes();
  }

  public getEvolutionGraph = (): Readonly<FilingEvolutionGraph> => this.graph;
}