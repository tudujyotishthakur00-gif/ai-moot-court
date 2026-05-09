'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

// Defines the characteristics for each judge's voice
interface VoiceProfile {
  pitch: number;
  rate: number;
  gender: 'male' | 'female';
}

const JUDGE_VOICE_PROFILES: Record<string, VoiceProfile> = {
  CHIEF_JUSTICE: { pitch: 0.8, rate: 0.9, gender: 'male' }, // Deep, formal, slightly slower
  JUSTICE_RAO: { pitch: 1.1, rate: 1.1, gender: 'male' }, // Higher pitch, faster, aggressive
  JUSTICE_SEN: { pitch: 1.2, rate: 0.95, gender: 'female' }, // Thoughtful, female voice if available
};

interface UseJudgeVoiceResult {
  isSupported: boolean;
  isSpeaking: boolean;
  speak: (text: string, judgeId: string) => void;
  stop: () => void;
}

export function useJudgeVoice(): UseJudgeVoiceResult {
  const [isSupported, setIsSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      setIsSupported(true);

      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      loadVoices();
      // Chrome loads voices asynchronously
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string, judgeId: string) => {
      if (!synthRef.current || !isSupported) return;

      stop(); // Stop any current speech

      // Clean up text (remove markdown, special chars that might sound weird)
      const cleanText = text.replace(/[*_#]/g, '').trim();
      if (!cleanText) return;

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const profile = JUDGE_VOICE_PROFILES[judgeId] || JUDGE_VOICE_PROFILES.CHIEF_JUSTICE;

      utterance.pitch = profile.pitch;
      utterance.rate = profile.rate;

      // Try to find an Indian English voice first, or fallback to UK/US
      const englishVoices = voices.filter(v => v.lang.startsWith('en'));
      
      let selectedVoice = englishVoices.find(v => v.lang === 'en-IN');
      
      // If we want a female voice and the selected one is male (heuristics, since gender isn't officially in the API)
      // Some voices have 'Female' or 'Male' in the name, or Google UK English Female
      if (profile.gender === 'female') {
         const femaleVoice = englishVoices.find(v => v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira'));
         if (femaleVoice) selectedVoice = femaleVoice;
      } else if (profile.gender === 'male') {
         const maleVoice = englishVoices.find(v => v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('david'));
         if (maleVoice) selectedVoice = maleVoice;
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.error('Speech synthesis error:', e);
        setIsSpeaking(false);
      };

      synthRef.current.speak(utterance);
    },
    [isSupported, stop, voices]
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    isSupported,
    isSpeaking,
    speak,
    stop,
  };
}
