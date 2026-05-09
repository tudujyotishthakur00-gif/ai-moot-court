'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Sparkles } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { ThemeToggle } from '@components/ui/ThemeToggle';
import { Badge } from '@components/ui/Badge';
import { Modal } from '@design-system/Modal';
import { useToast } from '@design-system/Toast';
import { Input, Select } from '@design-system/Form';
import { LoadingOverlay } from '@design-system/Loading';

export default function SettingsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [focusArea, setFocusArea] = useState('theming');
  const { toast } = useToast();

  const handleToast = (type: 'success' | 'error' | 'warning' | 'info') => {
    toast[type]('Phase 2 Demo', `Triggered a ${type} notification.`);
  };

  const handleLoading = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1400);
  };

  return (
    <main className="grid gap-10 py-8 text-white">
      <section className="grid gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-panel backdrop-blur-xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-court-gold/80">Phase 2 Lab</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">Advanced courtroom controls</h1>
            <p className="mt-4 text-base leading-7 text-white/70">
              Explore Phase 2 design-system scenarios for theming, notifications, and next-level courtroom tooling.
            </p>
          </div>
          <ThemeToggle />
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge variant="glass">Design system</Badge>
          <Badge variant="glass">Theming</Badge>
          <Badge variant="glass">Notifications</Badge>
          <Badge variant="glass">Future AI</Badge>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <LoadingOverlay isLoading={isLoading}>
          <Card className="space-y-6">
            <div className="flex items-center gap-3 text-court-gold">
              <Sparkles className="h-6 w-6" />
              <h2 className="text-2xl font-semibold text-white">Phase 2 Playground</h2>
            </div>
            <p className="text-white/70">
              Interact with live Phase 2 components and see the new UI systems in action.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                Open Demo Modal
              </Button>
              <Button variant="secondary" onClick={handleLoading}>
                Simulate Loading
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Button variant="ghost" onClick={() => handleToast('success')}>
                Success Toast
              </Button>
              <Button variant="ghost" onClick={() => handleToast('error')}>
              Error Toast
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Feedback notes"
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                placeholder="Enter a lab note"
              />
              <Select
                label="Focus area"
                value={focusArea}
                onChange={(event) => setFocusArea(event.target.value)}
                options={[
                  { value: 'theming', label: 'Theming' },
                  { value: 'notifications', label: 'Notifications' },
                  { value: 'modal', label: 'Modal UX' },
                  { value: 'loading', label: 'Loading states' },
                ]}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Badge variant="glass">{focusArea}</Badge>
              {feedback ? <Badge variant="glass">Custom note saved</Badge> : <Badge variant="glass">Add a note</Badge>}
            </div>
          </Card>
        </LoadingOverlay>

        <Card className="space-y-6">
          <div className="flex items-center gap-3 text-court-gold">
            <LayoutDashboard className="h-6 w-6" />
            <h2 className="text-2xl font-semibold text-white">What’s next</h2>
          </div>
          <ul className="space-y-3 text-white/75">
            <li className="rounded-3xl border border-white/10 bg-black/30 p-4">Quantum-inspired scoring architecture for rapid argument evaluation.</li>
            <li className="rounded-3xl border border-white/10 bg-black/30 p-4">Multi-round oral argument sessions with live feedback.</li>
            <li className="rounded-3xl border border-white/10 bg-black/30 p-4">Personal performance dashboard and analytics.</li>
            <li className="rounded-3xl border border-white/10 bg-black/30 p-4">Custom moot creation with peer review workflow.</li>
          </ul>
        </Card>
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-panel backdrop-blur-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.4em] text-court-gold/80">Next path</p>
            <h2 className="text-2xl font-semibold text-white">Continue building the AI courtroom experience.</h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/moots" className="inline-flex items-center justify-center rounded-full bg-court-gold px-5 py-3 text-sm font-semibold text-black transition duration-300 hover:bg-[#e6c86a]">
              Return to Moot Library
            </Link>
            <Link href="/" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-white/10">
              Back to Landing
            </Link>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Phase 2 demo modal">
        <div className="space-y-4">
          <p className="text-white/80">
            This modal demonstrates Phase 2 dialog transitions and polished overlay messaging for advanced court tools.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Button variant="primary" onClick={() => handleToast('info')}>
              Notify Judge
            </Button>
            <Button variant="secondary" onClick={handleLoading}>
              Run UI check
            </Button>
          </div>
          <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
            <p className="text-sm text-white/70">Current focus area: {focusArea}</p>
            <p className="mt-2 text-sm text-white/70">Note: {feedback || 'None yet'}</p>
          </div>
        </div>
      </Modal>
    </main>
  );
}
