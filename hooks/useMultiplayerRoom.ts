'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface TranscriptEntry {
  id?: string;
  speaker: string;
  text: string;
  timestamp?: number;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type RoomRole = 'Petitioner Counsel' | 'Respondent Counsel' | 'Intervenor' | 'Observer';

export interface Participant {
  id: string;
  name: string;
  role: RoomRole;
  isTyping?: boolean;
}

export function useMultiplayerRoom(roomId: string, currentUser: Participant | null) {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [syncedTranscript, setSyncedTranscript] = useState<TranscriptEntry[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  
  const channelRef = useRef<BroadcastChannel | null>(null);
  const transcriptRef = useRef<TranscriptEntry[]>([]);
  const lastSeenRef = useRef<Record<string, number>>({});

  // Keep a fresh ref to the transcript so incoming join events can be hydrated with the latest state
  useEffect(() => {
    transcriptRef.current = syncedTranscript;
  }, [syncedTranscript]);

  useEffect(() => {
    if (!currentUser) return; // Wait until the user has set up their role

    setConnectionStatus('connecting');
    let bc: BroadcastChannel;

    try {
      // Phase 5A Foundation: BroadcastChannel simulates WebSockets/Supabase locally.
      // To upgrade to Supabase Realtime, swap `bc` with `supabase.channel('...').subscribe()`.
      bc = new BroadcastChannel(`courtroom-room-${roomId}`);
      channelRef.current = bc;
      setConnectionStatus('connected');
    } catch (error) {
      console.error('Failed to initialize local multiplayer room', error);
      setConnectionStatus('error');
      return;
    }

    // Initialize self
    setParticipants([currentUser]);

    // Announce join to other peers in the room
    bc.postMessage({ type: 'JOIN', participant: currentUser });

    // Phase 5C: Reconnect recovery synchronization
    bc.postMessage({ type: 'REQUEST_SYNC', participantId: currentUser.id });

    // Phase 5F: Reconnect handling via browser events
    const handleReconnect = () => {
      bc.postMessage({ type: 'REQUEST_SYNC', participantId: currentUser.id });
      bc.postMessage({ type: 'JOIN', participant: currentUser });
    };
    window.addEventListener('online', handleReconnect);
    window.addEventListener('focus', handleReconnect);

    // Phase 5F: Participant heartbeat checks
    const heartbeatInterval = setInterval(() => {
      bc.postMessage({ type: 'HEARTBEAT', participant: currentUser });
    }, 5000);

    // Phase 5F: Stale connection cleanup
    const cleanupInterval = setInterval(() => {
      const now = Date.now();
      setParticipants(prev => {
        const active = prev.filter(p => {
          if (p.id === currentUser.id) return true; // Keep self active
          const lastSeen = lastSeenRef.current[p.id];
          return lastSeen && (now - lastSeen < 15000); // 15s timeout threshold
        });
        return active.length !== prev.length ? active : prev;
      });
    }, 10000);

    bc.onmessage = (event) => {
      const { type, payload, participant, participantId, isTyping, entry, entryId, text } = event.data;

      switch (type) {
        case 'JOIN':
          lastSeenRef.current[participant.id] = Date.now();
          setParticipants(prev => {
            const exists = prev.find(p => p.id === participant.id);
            const updated = exists ? prev : [...prev, participant];
            bc.postMessage({ type: 'SYNC_PARTICIPANTS', payload: updated });
            return updated;
          });
          if (transcriptRef.current.length > 0) {
            bc.postMessage({ type: 'SYNC_FULL_TRANSCRIPT', payload: transcriptRef.current });
          }
          break;
        
        case 'REQUEST_SYNC':
          if (transcriptRef.current.length > 0) {
            bc.postMessage({ type: 'SYNC_FULL_TRANSCRIPT', payload: transcriptRef.current });
          }
          break;

        case 'SYNC_PARTICIPANTS':
          setParticipants(prev => {
            const merged = [...prev];
            payload.forEach((p: Participant) => {
              lastSeenRef.current[p.id] = Date.now();
              if (!merged.find(existing => existing.id === p.id)) merged.push(p);
            });
            return merged;
          });
          break;

        case 'LEAVE':
          delete lastSeenRef.current[participantId];
          setParticipants(prev => prev.filter(p => p.id !== participantId));
          break;

        case 'SYNC_FULL_TRANSCRIPT':
          if (payload.length > transcriptRef.current.length) {
            setSyncedTranscript(payload);
          }
          break;

        case 'APPEND_ENTRY':
          setSyncedTranscript(prev => {
            if (prev.find(e => e.id && e.id === entry.id)) return prev; // Deduplicate
            const next = [...prev, entry];
            return next.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
          });
          break;

        case 'UPDATE_ENTRY':
          setSyncedTranscript(prev => prev.map(e => e.id === entryId ? { ...e, text } : e));
          break;

        case 'TYPING':
          setParticipants(prev => prev.map(p => p.id === participantId ? { ...p, isTyping } : p));
          break;

        case 'HEARTBEAT':
          lastSeenRef.current[participant.id] = Date.now();
          setParticipants(prev => {
            if (!prev.find(p => p.id === participant.id)) {
              return [...prev, participant];
            }
            return prev;
          });
          break;
      }
    };

    return () => {
      window.removeEventListener('online', handleReconnect);
      window.removeEventListener('focus', handleReconnect);
      clearInterval(heartbeatInterval);
      clearInterval(cleanupInterval);
      bc.postMessage({ type: 'LEAVE', participantId: currentUser.id });
      bc.close();
      setConnectionStatus('disconnected');
      channelRef.current = null;
    };
  }, [roomId, currentUser?.id]);

  const broadcastFullTranscript = useCallback((newTranscript: TranscriptEntry[]) => {
    if (currentUser?.role === 'Observer') return; // Spectator isolation
    setSyncedTranscript(newTranscript);
    if (channelRef.current) {
      channelRef.current.postMessage({ type: 'SYNC_FULL_TRANSCRIPT', payload: newTranscript });
    }
  }, []);

  const appendEntry = useCallback((entry: TranscriptEntry) => {
    if (currentUser?.role === 'Observer') return; // Spectator isolation

    const entryWithId = {
      ...entry,
      id: entry.id || Math.random().toString(36).substring(2, 9),
      timestamp: entry.timestamp || Date.now()
    };
    setSyncedTranscript(prev => {
      const next = [...prev, entryWithId];
      if (channelRef.current) {
        channelRef.current.postMessage({ type: 'APPEND_ENTRY', entry: entryWithId });
      }
      return next;
    });
  }, []);

  const updateEntry = useCallback((entryId: string, text: string) => {
    if (currentUser?.role === 'Observer') return; // Spectator isolation

    setSyncedTranscript(prev => {
      const next = prev.map(e => e.id === entryId ? { ...e, text } : e);
      if (channelRef.current) {
        channelRef.current.postMessage({ type: 'UPDATE_ENTRY', entryId, text });
      }
      return next;
    });
  }, []);

  const broadcastTyping = useCallback((isTyping: boolean) => {
    if (currentUser?.role === 'Observer') return; // Spectator isolation

    if (channelRef.current && currentUser) {
      setParticipants(prev => prev.map(p => p.id === currentUser.id ? { ...p, isTyping } : p));
      channelRef.current.postMessage({ type: 'TYPING', participantId: currentUser.id, isTyping });
    }
  }, [currentUser]);

  return { participants, syncedTranscript, connectionStatus, broadcastFullTranscript, appendEntry, updateEntry, broadcastTyping };
}