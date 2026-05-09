'use client';

import { useState, FormEvent } from 'react';
import {
  Ban,
  CheckCircle,
  CircleHelp,
  FileSignature,
  MapPinned,
  UserX,
  XCircle,
} from 'lucide-react';
import {
  SummonsServiceManager,
} from './serviceManager';
import {
  ServiceDeliveryGraph,
  ServiceOutcomeState,
  PredictedStrategyOutcome,
  ServiceAttempt,
} from './types';
import type { LucideIcon } from 'lucide-react';

const OUTCOME_DETAILS: Record<
  ServiceOutcomeState,
  { icon: LucideIcon; color: string; label: string }
> = {
  [ServiceOutcomeState.SERVED]: { icon: CheckCircle, color: 'text-green-400', label: 'Served' },
  [ServiceOutcomeState.SUBSTITUTED_SERVICE]: { icon: MapPinned, color: 'text-blue-400', label: 'Substituted Service' },
  [ServiceOutcomeState.REFUSED]: { icon: Ban, color: 'text-yellow-400', label: 'Refused' },
  [ServiceOutcomeState.AVOIDING_SERVICE]: { icon: UserX, color: 'text-orange-400', label: 'Avoiding Service' },
  [ServiceOutcomeState.NOT_FOUND]: { icon: XCircle, color: 'text-red-400', label: 'Not Found' },
  [ServiceOutcomeState.PENDING]: { icon: CircleHelp, color: 'text-gray-500', label: 'Pending' },
};

// --- Sub-components ---

function ServiceAttemptCard({ attempt }: { attempt: ServiceAttempt }) {
  const details = OUTCOME_DETAILS[attempt.outcome];
  const entropyColor = `hsl(0, 100%, ${60 - attempt.serviceEntropy * 20}%)`; // Redness based on entropy

  return (
    <div className="p-4 bg-court-surface rounded-xl border border-court-panel shadow-panel bg-court-glass">
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          <details.icon className={`h-6 w-6 ${details.color}`} />
          <div>
            <h3 className="font-bold text-white">{details.label}</h3>
            <p className="text-xs text-court-muted">{new Date(attempt.attemptDate).toLocaleString()}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold text-white">Entropy</p>
          <div className="w-20 h-2 mt-1 bg-gray-700 rounded-full">
            <div
              className="h-2 rounded-full"
              style={{ width: `${attempt.serviceEntropy * 50}%`, backgroundColor: entropyColor }}
            ></div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm italic">"{attempt.report}"</p>
      <p className="mt-2 text-xs text-right text-court-muted">
        Method: {attempt.method} at {attempt.address}
      </p>
    </div>
  );
}

function StrategyCard({ outcome }: { outcome: PredictedStrategyOutcome }) {
  const probabilityPercentage = (outcome.successProbability * 100).toFixed(0);

  return (
    <div className="p-4 bg-court-surface/50 rounded-lg border border-court-panel/50 backdrop-blur-sm">
      <h4 className="font-bold text-court-gold">{outcome.strategy.description}</h4>
      <div className="flex justify-between items-center mt-3">
        <div>
          <p className="text-xs text-white">Success Probability</p>
          <p className="text-2xl font-bold text-green-300">{probabilityPercentage}%</p>
        </div>
        <div>
          <p className="text-xs text-white">Estimated Cost</p>
          <p className="text-lg font-semibold text-yellow-300">${outcome.estimatedCost}</p>
        </div>
      </div>
      {outcome.entangledConsequences.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold text-white">Procedural Consequences:</p>
          <ul className="list-disc list-inside text-xs mt-1 space-y-1">
            {outcome.entangledConsequences.map((consequence, i) => (
              <li key={i}>{consequence}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function NewAttemptForm({
  onRecordAttempt,
}: {
  onRecordAttempt: (outcome: ServiceOutcomeState, report: string) => void;
}) {
  const [report, setReport] = useState('');
  const [outcome, setOutcome] = useState<ServiceOutcomeState>(ServiceOutcomeState.NOT_FOUND);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!report) return;
    onRecordAttempt(outcome, report);
    setReport('');
  };

  return (
    <div className="p-6 bg-court-surface rounded-xl border border-court-panel shadow-panel">
      <h3 className="text-xl font-bold text-white mb-4">Record New Attempt</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="outcome" className="block text-sm font-medium text-court-muted mb-1">
            Outcome
          </label>
          <select
            id="outcome"
            value={outcome}
            onChange={(e) => setOutcome(e.target.value as ServiceOutcomeState)}
            className="w-full bg-court-bg border border-court-panel rounded-md p-2 text-white focus:ring-court-gold focus:border-court-gold"
          >
            {Object.values(ServiceOutcomeState)
              .filter((s) => s !== ServiceOutcomeState.PENDING && s !== ServiceOutcomeState.SUBSTITUTED_SERVICE)
              .map((s) => (
                <option key={s} value={s}>
                  {OUTCOME_DETAILS[s].label}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label htmlFor="report" className="block text-sm font-medium text-court-muted mb-1">
            Process Server's Report
          </label>
          <textarea
            id="report"
            rows={3}
            value={report}
            onChange={(e) => setReport(e.target.value)}
            className="w-full bg-court-bg border border-court-panel rounded-md p-2 text-white focus:ring-court-gold focus:border-court-gold"
            placeholder="e.g., 'Party was not at the given address...'"
          />
        </div>
        <button
          type="submit"
          className="w-full px-4 py-2 bg-court-accent text-white font-bold rounded-md hover:bg-court-gold transition-colors disabled:bg-gray-600"
          disabled={!report}
        >
          Record Attempt
        </button>
      </form>
    </div>
  );
}

function AffidavitDisplay({
  affidavit,
  onGenerate,
}: {
  affidavit: string | null;
  onGenerate: () => void;
}) {
  return (
    <div className="p-6 bg-court-surface rounded-xl border border-court-panel shadow-panel">
      <h3 className="text-xl font-bold text-white mb-4">Affidavit of Service</h3>
      {!affidavit ? (
        <button
          onClick={onGenerate}
          className="flex items-center justify-center w-full px-4 py-3 bg-court-gold text-court-bg font-bold rounded-md hover:bg-court-glow transition-colors"
        >
          <FileSignature className="mr-2 h-4 w-4" />
          Generate Affidavit
        </button>
      ) : (
        <pre className="p-4 bg-court-bg rounded-md whitespace-pre-wrap text-sm text-court-muted font-mono">
          {affidavit}
        </pre>
      )}
    </div>
  );
}

// --- Main Page Component ---

export default function SummonsServicePage() {
  const [manager, setManager] = useState<SummonsServiceManager | null>(null);
  const [graph, setGraph] = useState<ServiceDeliveryGraph | null>(null);
  const [affidavit, setAffidavit] = useState<string | null>(null);

  const initializeManager = () => {
    const newManager = new SummonsServiceManager('CIVIL-2024-101', 'Respondent-JohnDoe');
    setManager(newManager);
    setGraph(newManager.getDeliveryGraph());
    setAffidavit(null);
  };

  const handleRecordAttempt = (outcome: ServiceOutcomeState, report: string) => {
    if (!manager) return;
    // In a real app, method and address would come from the form
    manager.recordAttempt(outcome, report, 'Personal by Bailiff', '123 Main St, Anytown');
    // Create a new object to trigger re-render
    setGraph({ ...manager.getDeliveryGraph() });
  };

  const handleGenerateAffidavit = () => {
    if (!manager) return;
    setAffidavit(manager.generateAffidavit());
  };

  const isServiceComplete =
    graph?.finalStatus === ServiceOutcomeState.SERVED ||
    graph?.finalStatus === ServiceOutcomeState.SUBSTITUTED_SERVICE;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-court-bg min-h-screen text-court-muted">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-court-gold">Summons & Service Simulation</h1>
          <p className="mt-2 text-lg">Visualize and interact with the quantum-enhanced service delivery process.</p>
        </header>

        {!manager ? (
          <div className="flex justify-center items-center h-64">
            <button
              onClick={initializeManager}
              className="px-8 py-4 bg-court-gold text-court-bg font-bold rounded-lg shadow-lg hover:bg-court-glow hover:shadow-court transition-all"
            >
              Initialize Simulation
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Timeline */}
            <div className="lg:col-span-2 space-y-6">
              <div className="p-6 bg-court-surface rounded-xl border border-court-panel shadow-panel">
                <h3 className="text-xl font-bold text-white mb-4">Service Delivery Graph</h3>
                {graph?.attempts.length === 0 ? (
                  <p>No service attempts recorded yet.</p>
                ) : (
                  <div className="space-y-4">
                    {graph?.attempts.map((attempt) => (
                      <ServiceAttemptCard key={attempt.attemptId} attempt={attempt} />
                    ))}
                  </div>
                )}
              </div>
              {isServiceComplete && <AffidavitDisplay affidavit={affidavit} onGenerate={handleGenerateAffidavit} />}
            </div>

            {/* Right Column: Actions & Predictions */}
            <div className="space-y-6">
              {!isServiceComplete ? (
                <>
                  <NewAttemptForm onRecordAttempt={handleRecordAttempt} />
                  {graph && graph.predictedOutcomes.length > 0 && (
                    <div className="p-6 bg-court-surface rounded-xl border border-court-panel shadow-panel">
                      <h3 className="text-xl font-bold text-white mb-4">Predicted Next Strategies</h3>
                      <div className="space-y-4">
                        {graph.predictedOutcomes.map((outcome) => (
                          <StrategyCard key={outcome.strategy.strategyId} outcome={outcome} />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 bg-court-surface rounded-xl border border-court-panel shadow-panel">
                  <div className="flex items-center space-x-4">
                    <CheckCircle className="h-8 w-8 text-green-400" />
                    <div>
                      <h3 className="text-xl font-bold text-white">Service Complete</h3>
                      <p className="text-sm">The party has been successfully served.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
