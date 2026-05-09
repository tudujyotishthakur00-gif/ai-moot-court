# Quantum Issue Framing Engine - Integration Guide

## Quick Integration

This guide shows how to integrate the Quantum-Enhanced Issue Framing Engine into the AI Moot Court system.

---

## Step 1: API Route Setup

Create a new API route at `app/api/issue-framing/route.ts`:

```typescript
import { QuantumIssuFramingEngine, type IssueAnalysisInput } from '@lib/issue-framing';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as IssueAnalysisInput;

    // Validate input
    if (!body.caseId || !body.description) {
      return NextResponse.json(
        { error: 'Missing required fields: caseId, description' },
        { status: 400 }
      );
    }

    // Initialize engine
    const engine = new QuantumIssuFramingEngine(body.caseId);

    // Run framing
    const result = await engine.frameIssues(body);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Issue framing error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
```

---

## Step 2: Frontend Component

Create a component at `components/issue-framing/IssueFramingPanel.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { useIssuFraming, useIssuAnalysis, useBurdenAnalysis } from '@hooks/useIssuFraming';
import type { IssueAnalysisInput } from '@lib/issue-framing';

export function IssueFramingPanel({ caseId }: { caseId: string }) {
  const [description, setDescription] = useState('');
  const [facts, setFacts] = useState<string[]>(['']);
  const framing = useIssuFraming();
  const analysis = useIssuAnalysis(framing.result);
  const burden = useBurdenAnalysis(framing.result);

  const handleAnalyze = async () => {
    const input: IssueAnalysisInput = {
      caseId,
      description,
      facts: facts.filter(f => f.trim().length > 0),
      parties: [],
      claimsAndDefenses: [],
      precedents: [],
      currentStage: 'ISSUES',
    };

    try {
      await framing.frameIssues(input);
    } catch (error) {
      console.error('Framing failed:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h2 className="text-xl font-semibold mb-4">Case Analysis</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Case Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="Enter case description..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Facts</label>
            {facts.map((fact, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={fact}
                  onChange={(e) => {
                    const newFacts = [...facts];
                    newFacts[idx] = e.target.value;
                    setFacts(newFacts);
                  }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="Enter fact..."
                />
                <button
                  onClick={() => setFacts(facts.filter((_, i) => i !== idx))}
                  className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              onClick={() => setFacts([...facts, ''])}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Add Fact
            </button>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={framing.isLoading || !description}
            className="w-full px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-400"
          >
            {framing.isLoading ? 'Analyzing...' : 'Analyze Issues'}
          </button>
        </div>
      </div>

      {/* Progress */}
      {framing.isLoading && (
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
          <h3 className="font-semibold mb-2">{framing.progress.phase}</h3>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${framing.progress.percentage}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">{framing.progress.message}</p>
        </div>
      )}

      {/* Error */}
      {framing.error && (
        <div className="bg-red-50 p-6 rounded-lg border border-red-200">
          <p className="text-red-700">{framing.error.message}</p>
          <button
            onClick={() => framing.reset()}
            className="mt-2 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Reset
          </button>
        </div>
      )}

      {/* Results */}
      {framing.result && (
        <div className="space-y-6">
          {/* Issues */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Framed Legal Issues ({analysis.highBurdenIssues.length})</h3>
            <div className="space-y-4">
              {analysis.highBurdenIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer"
                  onClick={() => analysis.setSelectedIssueId(issue.id)}
                >
                  <h4 className="font-semibold">{issue.title}</h4>
                  <div className="grid grid-cols-3 gap-4 mt-2 text-sm">
                    <div>
                      <p className="text-gray-600">Category</p>
                      <p className="font-medium">{issue.category}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Burden</p>
                      <p className="font-medium">{(issue.burden_weight * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Success Rate</p>
                      <p className="font-medium">{(issue.likelihood_of_success * 100).toFixed(0)}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Burden Summary */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold mb-4">Procedural Burden</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-gray-600">Total Burden</p>
                <p className="text-2xl font-bold">{burden.totalBurden.toFixed(0)}</p>
              </div>
              <div>
                <p className="text-gray-600">Estimated Time</p>
                <p className="text-2xl font-bold">{framing.result.estimatedTimelineWeeks} weeks</p>
              </div>
              <div>
                <p className="text-gray-600">Confidence</p>
                <p className="text-2xl font-bold">{(framing.result.confidence * 100).toFixed(0)}%</p>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              {Object.entries(burden.burdenByDimension).map(([dim, value]) => (
                <div key={dim} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{dim}</span>
                  <div className="flex-1 mx-4 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(value / burden.totalBurden) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## Step 3: Integration with Court File

Add to existing case page at `app/courtroom/[id]/page.tsx`:

```typescript
import { IssueFramingPanel } from '@components/issue-framing/IssueFramingPanel';

export default function CourtroomPage({ params }: { params: { id: string } }) {
  return (
    <div className="space-y-6">
      {/* Existing courtroom content */}
      
      {/* Add issue framing panel */}
      <section className="mt-8">
        <IssueFramingPanel caseId={params.id} />
      </section>
    </div>
  );
}
```

---

## Step 4: Store Integration (Zustand)

Create a store slice at `store/useIssueFramingStore.ts`:

```typescript
import { create } from 'zustand';
import { IssuFramingResult } from '@lib/issue-framing';

interface IssueFramingStore {
  results: Map<string, IssuFramingResult>;
  setResult: (caseId: string, result: IssuFramingResult) => void;
  getResult: (caseId: string) => IssuFramingResult | undefined;
  clearResult: (caseId: string) => void;
}

export const useIssueFramingStore = create<IssueFramingStore>((set, get) => ({
  results: new Map(),
  setResult: (caseId, result) => {
    set((state) => {
      const newResults = new Map(state.results);
      newResults.set(caseId, result);
      return { results: newResults };
    });
  },
  getResult: (caseId) => {
    return get().results.get(caseId);
  },
  clearResult: (caseId) => {
    set((state) => {
      const newResults = new Map(state.results);
      newResults.delete(caseId);
      return { results: newResults };
    });
  },
}));
```

---

## Step 5: Connect to Moot Store

Update `store/useMootStore.ts`:

```typescript
import { useIssueFramingStore } from './useIssueFramingStore';

export function useCaseWithIssueFraming(caseId: string) {
  const mootCase = useMootStore((state) => state.cases[caseId]);
  const framingResult = useIssueFramingStore((state) => state.getResult(caseId));
  
  return { mootCase, framingResult };
}
```

---

## Step 6: Visualize Dependency Graph

Create a visualization component at `components/issue-framing/DependencyGraphView.tsx`:

```typescript
'use client';

import { useMemo } from 'react';
import { IssueDependencyGraph } from '@lib/issue-framing';

export function DependencyGraphView({ graph }: { graph: IssueDependencyGraph }) {
  const edges = graph.edges;
  const nodes = graph.nodes;

  return (
    <div className="w-full h-96 bg-white border border-gray-200 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Issue Dependency Graph</h3>
      
      <div className="space-y-4">
        {/* Simplified text representation */}
        {graph.criticalPath.map((node, idx) => (
          <div key={node.issueId} className="flex items-center">
            <div className="px-3 py-2 bg-blue-100 rounded-lg min-w-max">
              <p className="font-semibold text-sm">{idx + 1}. {node.title}</p>
              <p className="text-xs text-gray-600">{node.estimatedResolutionTime} days</p>
            </div>
            {idx < graph.criticalPath.length - 1 && (
              <div className="flex-1 mx-2 border-t-2 border-blue-400" />
            )}
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 mt-4">
        Critical path length: {graph.criticalPath.length} issues
      </p>
    </div>
  );
}
```

---

## Step 7: Connect to Judge Analysis

Update judge streaming to include issue context:

```typescript
import { useIssuFraming } from '@hooks/useIssuFraming';

export function useJudgeWithIssueContext(caseId: string) {
  const frameResult = /* get framing result */;
  
  // Enhance judge analysis with issue context
  const systemPrompt = `
    You are analyzing a case with the following framed issues:
    
    ${frameResult?.framedIssues.map(i => `- ${i.title} (burden: ${i.burden_weight})`).join('\n')}
    
    Use this structure to guide your analysis.
  `;
  
  return systemPrompt;
}
```

---

## Step 8: Database Schema (Prisma)

Add to `prisma/schema.prisma`:

```prisma
model IssuFramingResult {
  id            String   @id @default(cuid())
  caseId        String   @unique
  timestamp     DateTime @default(now())
  
  // JSON storage for complex structures
  framedIssues  Json     // FramedLegalIssue[]
  burdenMatrix  Json     // BurdenMatrix
  dependencyGraph Json   // IssueDependencyGraph
  
  // Metrics
  totalBurden        Float
  estimatedWeeks     Int
  confidence         Float
  entanglement       Float
  
  // Audit
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  case Case @relation(fields: [caseId], references: [id])
}

model Case {
  // ... existing fields ...
  issuFraming IssuFramingResult?
}
```

---

## Step 9: Enable Caching

Create cache layer at `lib/cache/issueFramingCache.ts`:

```typescript
import { IssuFramingResult } from '@lib/issue-framing';

const cache = new Map<string, IssuFramingResult>();
const timestamps = new Map<string, number>();

const CACHE_TTL = 1000 * 60 * 60; // 1 hour

export function cacheFramingResult(caseId: string, result: IssuFramingResult) {
  cache.set(caseId, result);
  timestamps.set(caseId, Date.now());
}

export function getFramingResult(caseId: string): IssuFramingResult | null {
  const cached = cache.get(caseId);
  const timestamp = timestamps.get(caseId);
  
  if (!cached || !timestamp) return null;
  if (Date.now() - timestamp > CACHE_TTL) {
    cache.delete(caseId);
    timestamps.delete(caseId);
    return null;
  }
  
  return cached;
}
```

---

## Step 10: Testing Integration

Create test file at `__tests__/issue-framing.integration.test.ts`:

```typescript
import { QuantumIssuFramingEngine } from '@lib/issue-framing';

describe('Issue Framing Integration', () => {
  it('should frame issues for a contract dispute', async () => {
    const engine = new QuantumIssuFramingEngine('test-case-1');
    
    const result = await engine.frameIssues({
      caseId: 'test-case-1',
      description: 'Contract dispute',
      facts: ['Fact 1', 'Fact 2'],
      parties: ['Party A', 'Party B'],
      claimsAndDefenses: ['Breach claim'],
      precedents: [],
      currentStage: 'ISSUES',
    });
    
    expect(result.framedIssues.length).toBeGreaterThan(0);
    expect(result.totalProceduralBurden).toBeGreaterThan(0);
    expect(result.confidence).toBeGreaterThan(0);
  });
});
```

---

## File Locations Summary

```
✅ Core Engine:
  └─ lib/issue-framing/
     ├─ index.ts
     ├─ types.ts
     ├─ quantumAnalyzer.ts
     ├─ proceduralGraphEngine.ts
     └─ semanticProcessor.ts

✅ Frontend Integration:
  ├─ hooks/useIssuFraming.ts
  ├─ components/issue-framing/IssueFramingPanel.tsx
  ├─ components/issue-framing/DependencyGraphView.tsx
  └─ store/useIssueFramingStore.ts

✅ Backend:
  └─ app/api/issue-framing/route.ts

✅ Documentation:
  ├─ ISSUE_FRAMING_ENGINE.md
  ├─ API_REFERENCE.md
  └─ lib/issue-framing/examples.ts
```

---

## Testing the Integration

1. **Test API**:
   ```bash
   curl -X POST http://localhost:3000/api/issue-framing \
     -H "Content-Type: application/json" \
     -d '{
       "caseId": "test-1",
       "description": "Contract dispute",
       "facts": ["Fact 1"],
       "parties": ["A", "B"],
       "claimsAndDefenses": ["Breach"],
       "precedents": [],
       "currentStage": "ISSUES"
     }'
   ```

2. **Run Examples**:
   ```bash
   npm run ts-node lib/issue-framing/examples.ts
   ```

3. **Run Tests**:
   ```bash
   npm test -- __tests__/issue-framing.integration.test.ts
   ```

---

## Performance Optimization Tips

1. **Cache results** per case
2. **Lazy load** framing in background
3. **Memoize** heavy computations
4. **Use Promise.all** for parallel analysis
5. **Stream** results to UI progressively

---

## Next Steps

1. ✅ Implement Step 1-3 (API & Components)
2. ✅ Add Step 4-5 (State Management)
3. ✅ Implement Step 6-7 (Visualization)
4. ✅ Set up Step 8-9 (Database & Caching)
5. ✅ Add Step 10 (Testing)

---

## Support & Troubleshooting

**Issue: Slow framing**
- Check input size (facts, claims)
- Enable caching
- Run in background worker

**Issue: Memory usage**
- Limit stored results
- Clear old cache entries
- Use streaming for large cases

**Issue: UI not updating**
- Verify hook dependency arrays
- Check state management
- Add error boundaries

---

## Reference Documentation

- **Architecture**: [ISSUE_FRAMING_ENGINE.md](./ISSUE_FRAMING_ENGINE.md)
- **API Reference**: [API_REFERENCE.md](./lib/issue-framing/API_REFERENCE.md)
- **Examples**: [examples.ts](./lib/issue-framing/examples.ts)
- **Build Summary**: [QUANTUM_ISSUE_FRAMING_BUILD.md](./QUANTUM_ISSUE_FRAMING_BUILD.md)

---

**Last Updated**: May 9, 2026  
**Status**: Integration Ready ✅
