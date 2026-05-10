'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MOOTS } from '../../../data/moots';
import { useMultiplayerRoom, RoomRole, Participant } from '../../../hooks/useMultiplayerRoom';
import { generateBenchCoordinationPrompt } from '../../../lib/judge/multiplayerOrchestrator';

export default function CourtroomPage({ params }: { params: { id: string } }) {
  const moot = MOOTS.find((m) => m.id === params.id);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<RoomRole>('Petitioner Counsel');
  const [currentUser, setCurrentUser] = useState<Participant | null>(null);
  const [argument, setArgument] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Phase 5B: Live Collaborative Hearings
  const { participants, syncedTranscript: transcript, connectionStatus, appendEntry, broadcastTyping } = useMultiplayerRoom(params.id, currentUser);

  if (!moot) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-court-bg text-white p-4">
        <div className="bg-court-surface border border-court-panel rounded-xl p-8 max-w-md w-full text-center shadow-panel">
          <h1 className="text-3xl font-bold text-red-400 mb-4">Case Not Found</h1>
          <p className="text-court-muted mb-6">The requested moot court case does not exist on the docket.</p>
          <Link href="/" className="inline-block bg-court-gold text-court-bg px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors">
            Return to Docket
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!argument.trim() || !currentUser) return;
    
    broadcastTyping(false);

    const currentArg = argument;
    const speakerString = `${currentUser.name} (${currentUser.role})`;
    
    appendEntry({ speaker: speakerString, text: currentArg });
    setArgument('');
    setIsLoading(true);

    const orchestratedArgument = `${generateBenchCoordinationPrompt([...transcript, { speaker: speakerString, text: currentArg }], speakerString)}\n\n[COUNSEL SUBMISSION]: ${currentArg}`;

    try {
      const res = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ argument: orchestratedArgument, caseId: params.id, transcript: [...transcript, { speaker: speakerString, text: currentArg }] }),
      });
      if (!res.ok) throw new Error('Failed to fetch from bench');
      const data = await res.json();
      appendEntry({ speaker: data.judgeName || 'Judge', text: data.response || 'Please proceed, counsel.' });
    } catch (error) {
      appendEntry({ speaker: moot.bench[0].name, text: 'Counsel, we are having trouble hearing you. [System: API Connection Error]' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-court-bg text-white p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-5xl w-full">
        <Link href="/" className="text-court-gold hover:text-yellow-400 hover:underline mb-6 inline-block transition-colors">
          &larr; Back to Docket
        </Link>
        
        <div className="bg-court-surface border border-court-panel rounded-xl p-6 md:p-8 shadow-panel">
          <div className="flex flex-col md:flex-row justify-between items-start mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-court-gold mb-2">{moot.title}</h1>
              <p className="text-court-muted">{moot.description}</p>
            </div>
            <span className="px-4 py-1.5 bg-court-panel rounded-full text-sm font-semibold tracking-wide shadow-sm">
              {moot.level} Case
            </span>
          </div>
          
          <div className="bg-black/30 p-6 rounded-lg mb-8 border border-white/5">
            <h2 className="text-xl font-semibold mb-3 text-white">Problem Statement</h2>
            <p className="text-gray-300 leading-relaxed text-sm md:text-base">{moot.problemStatement}</p>
          </div>
          
          <div>
            <h2 className="text-xl font-semibold mb-4 text-court-gold">The Bench</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {moot.bench.map((judge, idx) => (
                <div key={idx} className="bg-black/40 border border-white/10 p-5 rounded-lg text-center shadow-sm">
                  <h3 className="font-bold text-lg mb-1">{judge.name}</h3>
                  <p className="text-sm font-medium text-court-muted mb-3">{judge.role}</p>
                  <span className="inline-block px-3 py-1 bg-white/5 rounded text-xs text-gray-400">
                    Experience: {judge.experience}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {!isSimulationActive ? (
            <div className="mt-10 border-t border-white/10 pt-8 flex flex-col items-center gap-4">
              <h2 className="text-xl font-semibold text-court-gold">Join the Hearing</h2>
              <input 
                type="text" 
                placeholder={userRole === 'Observer' ? "Optional: Enter your name" : "Enter your name"} 
                value={userName} 
                onChange={(e) => setUserName(e.target.value)}
                className="w-full max-w-sm bg-black/40 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-court-gold"
              />
              <select 
                value={userRole} 
                onChange={(e) => setUserRole(e.target.value as RoomRole)}
                className="w-full max-w-sm bg-black/40 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-court-gold"
              >
                <option value="Petitioner Counsel">Petitioner Counsel</option>
                <option value="Respondent Counsel">Respondent Counsel</option>
                <option value="Intervenor">Intervenor</option>
                <option value="Observer">Observer</option>
              </select>
              <button 
                onClick={() => {
                  const finalName = userRole === 'Observer' && !userName.trim() ? 'Anonymous Spectator' : userName.trim();
                  if (userRole !== 'Observer' && !finalName) return;
                  setCurrentUser({ id: Math.random().toString(36).substring(2, 9), name: finalName, role: userRole });
                  setIsSimulationActive(true);
                }}
                disabled={userRole !== 'Observer' && !userName.trim()}
                className="bg-court-gold text-court-bg px-8 py-3 rounded-lg font-bold hover:bg-yellow-400 transition-colors shadow-lg disabled:opacity-50"
              >
                {userRole === 'Observer' ? 'Observe Hearing' : 'Enter Simulation'}
              </button>
            </div>
          ) : (
            <div className="mt-10 border-t border-white/10 pt-8">
              {/* Use a 3-column grid to perfectly center the middle item */}
              <div className="grid grid-cols-3 items-center mb-4 gap-4">
                <div className="flex justify-start">
                  <h2 className="text-xl font-semibold text-court-gold">Live Transcript</h2>
                </div>
                
                <div className="flex justify-center">
                  {/* Place your <Timer /> component here! */}
                </div>

                <div className="flex flex-col items-end gap-1">
                  <div className="text-xs bg-black/40 px-3 py-1.5 rounded border border-white/10 flex items-center gap-2">
                    <span 
                      className={`w-2 h-2 rounded-full ${
                        connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' :
                        connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'
                      }`} 
                      title={`Status: ${connectionStatus}`}
                    ></span>
                    {participants.filter(p => p.role !== 'Observer').length} Advocate{participants.filter(p => p.role !== 'Observer').length === 1 ? '' : 's'}
                    {participants.filter(p => p.role === 'Observer').length > 0 && (
                      <span className="ml-1 pl-2 border-l border-white/20 text-gray-400">
                        {participants.filter(p => p.role === 'Observer').length} Observer{participants.filter(p => p.role === 'Observer').length === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                  {participants.filter(p => p.isTyping && p.id !== currentUser?.id).length > 0 && (
                    <span className="text-xs text-court-gold italic">
                      {participants.filter(p => p.isTyping && p.id !== currentUser?.id).map(p => p.name).join(', ')} is typing...
                    </span>
                  )}
                </div>
              </div>
              <div className="bg-black/50 border border-white/10 rounded-lg p-4 h-64 overflow-y-auto mb-4 flex flex-col gap-3 shadow-inner">
                {transcript.length === 0 && (
                  <p className="text-gray-500 italic text-center mt-auto mb-auto">The bench is ready for your opening statement, counsel.</p>
                )}
                {transcript.map((entry, idx) => (
                  <div key={entry.id || idx} className={`p-3 rounded-lg ${entry.speaker.includes(currentUser?.name || 'Counsel (You)') ? 'bg-blue-900/30 ml-8 border-l-2 border-blue-500' : 'bg-court-surface mr-8 border-l-2 border-court-gold'}`}>
                    <span className="block text-xs text-gray-400 mb-1 font-semibold">{entry.speaker}</span>
                    <p className="text-sm text-gray-200">{entry.text}</p>
                  </div>
                ))}
                {isLoading && (
                  <div className="text-gray-400 text-sm italic animate-pulse mr-8">The bench is conferring...</div>
                )}
              </div>
              {currentUser?.role !== 'Observer' ? (
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={argument}
                    onChange={(e) => {
                      setArgument(e.target.value);
                      broadcastTyping(e.target.value.length > 0);
                    }}
                    onBlur={() => broadcastTyping(false)}
                    placeholder={`State your argument as ${currentUser?.role}...`}
                    className="flex-1 bg-black/40 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-court-gold"
                    disabled={isLoading}
                  />
                  <button type="submit" disabled={isLoading} className="bg-court-gold text-court-bg px-6 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors disabled:opacity-50">
                    Speak
                  </button>
                </form>
              ) : (
                <div className="p-3 bg-black/40 border border-white/10 rounded-lg text-center text-sm text-gray-400">
                  You are spectating this hearing as an Observer.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}