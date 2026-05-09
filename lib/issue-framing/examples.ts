/**
 * Example: Using the Quantum-Enhanced Issue Framing Engine
 * 
 * This example demonstrates how to:
 * 1. Initialize the framing engine
 * 2. Analyze a case with multiple disputes
 * 3. Extract and analyze framed issues
 * 4. Review burden allocation
 * 5. Understand dependency relationships
 */

import { QuantumIssuFramingEngine, type IssueAnalysisInput } from '@lib/issue-framing';

/**
 * Example Case: Contract Dispute with Multiple Dimensions
 */
async function exampleContractDispute() {
  console.log('═'.repeat(60));
  console.log('Example: Contract Dispute Case Analysis');
  console.log('═'.repeat(60));

  // Define the case details
  const caseInput: IssueAnalysisInput = {
    caseId: 'Contract-2024-001',
    description:
      'Dispute between Acme Corp and BuildCo regarding a construction contract. ' +
      'Acme claims BuildCo breached the contract by failing to complete work by the deadline. ' +
      'BuildCo defends by claiming force majeure and scope changes.',
    facts: [
      'Contract signed on January 15, 2024 for $500,000 construction project',
      'Expected completion date was June 15, 2024',
      'BuildCo requested scope changes in March 2024',
      'Severe weather events in April-May 2024 delayed work',
      'Work is still 40% incomplete as of October 2024',
      'Acme withheld final payment and demanded damages',
      'BuildCo claims force majeure shields from liability',
      'Multiple change orders were issued but not signed by both parties',
    ],
    parties: ['Acme Corp', 'BuildCo Inc'],
    claimsAndDefenses: [
      'Acme claims: BuildCo breached contract by failing to meet deadline',
      'Acme seeks: Damages for delay, cost of corrective work, loss of use',
      'BuildCo defense: Force majeure events beyond our control',
      'BuildCo defense: Acme caused delays through scope change requests',
      'BuildCo claims: Acme owes payment for work completed and materials',
    ],
    precedents: [
      'Force Majeure Doctrine (established contract law)',
      'Material Breach Standard (courts require substantial failure)',
      'Waiver of Strict Compliance (accepting partial performance)',
      'Good Faith Obligation in Contracts',
    ],
    currentStage: 'ISSUES',
  };

  // Initialize framing engine
  const engine = new QuantumIssuFramingEngine(caseInput.caseId);

  try {
    // Run complete issue framing workflow
    const result = await engine.frameIssues(caseInput);

    console.log('\n✓ Framing Complete\n');

    // ========== SECTION 1: Framed Issues ==========
    console.log('┌─ FRAMED LEGAL ISSUES ─────────────────────────────────────┐');
    console.log(`│ Total Issues Identified: ${result.framedIssues.length}`);
    console.log(`│ System Entanglement: ${(result.overallSystemEntanglement * 100).toFixed(1)}%`);
    console.log(`│ Overall Confidence: ${(result.confidence * 100).toFixed(1)}%`);
    console.log('└────────────────────────────────────────────────────────────┘\n');

    result.framedIssues.forEach((issue, idx) => {
      console.log(`Issue ${idx + 1}: ${issue.title}`);
      console.log(`├─ Category: ${issue.category}`);
      console.log(`├─ Burden Weight: ${(issue.burden_weight * 100).toFixed(1)}%`);
      console.log(`├─ Success Likelihood: ${(issue.likelihood_of_success * 100).toFixed(1)}%`);
      console.log(`├─ Quantum State:`);
      console.log(`│  ├─ Unresolved Probability (α): ${issue.quantum_state_vector.alpha.toFixed(2)}`);
      console.log(`│  ├─ Resolved Probability (β): ${issue.quantum_state_vector.beta.toFixed(2)}`);
      console.log(`│  └─ Measurement Confidence: ${(issue.quantum_state_vector.measurement_confidence * 100).toFixed(1)}%`);

      if (issue.entangledIssues.length > 0) {
        console.log(`├─ Entangled with ${issue.entangledIssues.length} other issue(s):`);
        issue.entangledIssues.forEach((ent) => {
          console.log(`│  └─ ${ent.dependencyType} (strength: ${ent.entanglementStrength.toFixed(2)})`);
        });
      }

      if (issue.legal_precedents.length > 0) {
        console.log(`├─ Applicable Precedents: ${issue.legal_precedents.join(', ')}`);
      }

      console.log(`└─ Stage: ${issue.procedural_path}\n`);
    });

    // ========== SECTION 2: Procedural Burden ==========
    console.log('\n┌─ PROCEDURAL BURDEN ANALYSIS ──────────────────────────────┐');
    console.log(`│ Total Procedural Burden: ${result.totalProceduralBurden.toFixed(1)} units`);
    console.log(`│ Estimated Timeline: ${result.estimatedTimelineWeeks} weeks (~${(result.estimatedTimelineWeeks * 7).toFixed(0)} days)`);
    console.log('└────────────────────────────────────────────────────────────┘\n');

    console.log('Burden by Dimension:');
    result.burdenMatrix.dimensions.forEach((dim) => {
      const allocationWidth = Math.round(dim.weight * 30);
      const bar = '█'.repeat(allocationWidth) + '░'.repeat(30 - allocationWidth);
      console.log(`  ${dim.name.padEnd(20)} ${bar} ${(dim.weight * 100).toFixed(0)}%`);
      console.log(`    ├─ Total Units: ${dim.totalUnits}`);
      console.log(`    └─ Distribution: [${dim.distributedLoad.map((l) => l.toFixed(1)).join(', ')}]\n`);
    });

    console.log('\nBurden by Issue:');
    result.burdenMatrix.issueBurdenMap.forEach((map) => {
      const issue = result.framedIssues.find((i) => i.id === map.issueId);
      if (issue) {
        console.log(`  ${issue.title.padEnd(40)}: ${map.burdenScore.toFixed(1)} burden`);
        console.log(`    └─ Required Actions: ${map.requiredActions.length}`);
        map.requiredActions.forEach((action) => {
          console.log(
            `      • ${action.action} (${action.estimatedHours}h, complexity: ${action.complexity})`
          );
        });
      }
    });

    // ========== SECTION 3: Issue Dependencies ==========
    console.log('\n┌─ ISSUE DEPENDENCY GRAPH ──────────────────────────────────┐');
    console.log(`│ Total Issues: ${result.dependencyGraph.nodes.length}`);
    console.log(`│ Total Dependencies: ${result.dependencyGraph.edges.length}`);
    console.log(`│ Critical Path Length: ${result.dependencyGraph.criticalPath.length} issues`);
    console.log('└────────────────────────────────────────────────────────────┘\n');

    console.log('Critical Path (Highest Burden Sequence):');
    result.dependencyGraph.criticalPath.forEach((node, idx) => {
      console.log(
        `  ${idx + 1}. ${node.title} (${node.estimatedResolutionTime} days, criticality: ${(node.criticalityScore * 100).toFixed(0)}%)`
      );
    });

    console.log('\nProcedural Order (Topological Sort):');
    result.dependencyGraph.topologicalOrdering.slice(0, 5).forEach((issueId, idx) => {
      const node = result.dependencyGraph.nodes.find((n) => n.issueId === issueId);
      if (node) {
        console.log(`  ${idx + 1}. ${node.title}`);
      }
    });
    if (result.dependencyGraph.topologicalOrdering.length > 5) {
      console.log(`  ... and ${result.dependencyGraph.topologicalOrdering.length - 5} more`);
    }

    console.log('\nDependency Relationships:');
    result.dependencyGraph.edges.slice(0, 5).forEach((edge) => {
      const source = result.dependencyGraph.nodes.find((n) => n.issueId === edge.sourceIssueId);
      const target = result.dependencyGraph.nodes.find((n) => n.issueId === edge.targetIssueId);
      if (source && target) {
        console.log(
          `  ${source.title} ──[${edge.dependencyType}]──> ${target.title} (strength: ${edge.strength.toFixed(2)})`
        );
      }
    });
    if (result.dependencyGraph.edges.length > 5) {
      console.log(`  ... and ${result.dependencyGraph.edges.length - 5} more dependencies`);
    }

    // ========== SECTION 4: Quantum Metrics ==========
    console.log(
      '\n┌─ QUANTUM METRICS ─────────────────────────────────────────┐'
    );

    const coherentIssues = result.framedIssues.filter(
      (i) => i.quantum_state_vector.measurement_confidence > 0.7
    ).length;
    const ambiguousIssues = result.framedIssues.filter(
      (i) => i.quantum_state_vector.measurement_confidence <= 0.7
    ).length;

    console.log(`│ System Health:`);
    console.log(
      `│ ├─ Well-Defined Issues: ${coherentIssues}/${result.framedIssues.length}`
    );
    console.log(
      `│ ├─ Ambiguous Issues: ${ambiguousIssues}/${result.framedIssues.length}`
    );
    console.log(`│ ├─ Overall Entanglement: ${(result.overallSystemEntanglement * 100).toFixed(1)}%`);
    console.log(`│ └─ Confidence Level: ${(result.confidence * 100).toFixed(1)}%`);
    console.log('└────────────────────────────────────────────────────────────┘\n');

    // ========== SECTION 5: Entanglement Effects ==========
    console.log('Entanglement Effects (Burden Multipliers):');
    result.burdenMatrix.entanglementEffects.slice(0, 3).forEach((effect) => {
      const sourceIssue = result.framedIssues.find((i) => i.id === effect.sourceIssueId);
      const targetIssue = result.framedIssues.find((i) => i.id === effect.targetIssueId);
      if (sourceIssue && targetIssue) {
        console.log(`  ${sourceIssue.title}`);
        console.log(`    └─ affects ${targetIssue.title}`);
        console.log(`       (multiplier: ${effect.burdenMultiplier.toFixed(2)}x)`);
      }
    });

    // ========== Summary ==========
    console.log('\n' + '═'.repeat(60));
    console.log('SUMMARY');
    console.log('═'.repeat(60));
    console.log(`Case: ${caseInput.caseId}`);
    console.log(`Issues Identified: ${result.framedIssues.length}`);
    console.log(`Procedural Burden: ${result.totalProceduralBurden.toFixed(1)} units`);
    console.log(`Estimated Duration: ${result.estimatedTimelineWeeks} weeks`);
    console.log(`System Entanglement: ${(result.overallSystemEntanglement * 100).toFixed(1)}%`);
    console.log(`Framing Confidence: ${(result.confidence * 100).toFixed(1)}%`);
    console.log('═'.repeat(60) + '\n');
  } catch (error) {
    console.error('Error during issue framing:', error);
  }
}

/**
 * Example using hooks (React/Next.js context)
 */
function exampleWithHooks() {
  console.log('═'.repeat(60));
  console.log('Example: Using React Hooks');
  console.log('═'.repeat(60));

  // This would be used in a React component like:
  /*
  import { useIssuFraming, useIssuAnalysis, useBurdenAnalysis } from '@hooks/useIssuFraming';

  export function CaseAnalysisComponent() {
    const framing = useIssuFraming();
    const analysis = useIssuAnalysis(framing.result);
    const burden = useBurdenAnalysis(framing.result);

    async function handleAnalyzeCase() {
      const input: IssueAnalysisInput = {
        caseId: 'case-001',
        description: '...',
        facts: [...],
        parties: [...],
        claimsAndDefenses: [...],
        precedents: [...],
        currentStage: 'ISSUES',
      };

      try {
        await framing.frameIssues(input);
      } catch (error) {
        console.error('Framing failed:', error);
      }
    }

    return (
      <div>
        {framing.isLoading && <LoadingIndicator progress={framing.progress} />}
        {framing.error && <ErrorDisplay error={framing.error} />}
        {framing.result && (
          <>
            <IssuesList issues={analysis.highBurdenIssues} />
            <BurdenMatrix dimensions={burden.burdenByDimension} />
            <DependencyGraph graph={framing.result.dependencyGraph} />
          </>
        )}
        <button onClick={handleAnalyzeCase}>Analyze Case</button>
      </div>
    );
  }
  */

  console.log(
    'See example React component code above for hook integration pattern.\n'
  );
}

/**
 * Run the examples
 */
async function runExamples() {
  try {
    await exampleContractDispute();
    exampleWithHooks();
  } catch (error) {
    console.error('Example execution failed:', error);
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  runExamples();
}

export { exampleContractDispute, exampleWithHooks };
