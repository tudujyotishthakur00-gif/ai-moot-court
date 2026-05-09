'use client';

import { useEffect, useState } from 'react';
import { BarChart, FileQuestion } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { JudicialFeedbackDashboard } from '@components/courtroom/JudicialFeedbackDashboard';
import { ArgumentEvaluationDisplay } from '@components/courtroom/ArgumentEvaluationDisplay';
import { useMootStore } from '@store/useMootStore';

export default function AnalyticsPage() {
  const pastSessions = useMootStore((state) => state.pastSessions);
  const clearPastSessions = useMootStore((state) => state.clearPastSessions);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <main className="relative grid gap-16 py-10 text-white min-h-screen"><p className="text-center mt-20 text-white/60">Loading analytics...</p></main>;
  }

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all session history? This action cannot be undone.')) {
      clearPastSessions();
    }
  };

  return (
    <main className="relative grid gap-16 py-10 text-white">
      <header>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
          <h1 className="flex items-center gap-4 text-5xl font-semibold leading-tight text-white sm:text-6xl">
            <BarChart className="h-12 w-12 text-court-gold" />
            Performance Analytics
          </h1>
          {pastSessions.length > 0 && (
            <Button variant="secondary" onClick={handleClearHistory}>
              Clear History
            </Button>
          )}
        </div>
        <p className="mt-4 max-w-2xl text-base leading-8 text-white/70">
          This is the central hub for reviewing your courtroom performance. After each session, you can analyze key metrics here.
        </p>
      </header>

      {pastSessions.length > 0 ? (
        <div className="space-y-12">
          {pastSessions.map((session) => (
            <Card key={session.id} className="overflow-hidden">
              <div className="bg-white/5 p-6">
                <h2 className="text-2xl font-semibold text-white">{session.caseTitle}</h2>
                <p className="text-sm text-white/60">
                  {new Date(session.date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              </div>
              <div className="grid gap-6 p-6 md:grid-cols-2">
                <ArgumentEvaluationDisplay metrics={session.metrics} />
                <JudicialFeedbackDashboard behavior={session.behavior} />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center">
          <FileQuestion className="mx-auto h-16 w-16 text-court-gold/50" />
          <h2 className="mt-4 text-2xl font-semibold">No Session Data</h2>
          <p className="mt-2 text-white/60">Complete a courtroom session to see your performance analytics here.</p>
        </Card>
      )}
    </main>
  );
}
