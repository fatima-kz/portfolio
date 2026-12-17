'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FaRobot } from 'react-icons/fa';
import { FiMic, FiX, FiVolume2 } from 'react-icons/fi';

type VoiceMessage = {
  role: 'user' | 'assistant';
  content: string;
};

type VoiceApiResponse = {
  content?: string;
  provider?: string;
};

type RecognitionConstructor = new () => RecognitionInstance;

type RecognitionResultLike = {
  0: { transcript: string };
  isFinal?: boolean;
};

type RecognitionEventLike = {
  results: ArrayLike<RecognitionResultLike>;
};

type RecognitionErrorLike = {
  error?: string;
};

type RecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: RecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

type SpeechSynthesisVoiceLike = SpeechSynthesisVoice & {
  name?: string;
  lang?: string;
  default?: boolean;
};

const voiceCleanupPattern = /[`*_~>|#\-—–•·,.:;!?()[\]{}<>/\\|“”"'@#$%^&+=]/g;

const cleanSpeechText = (text: string) => {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\bhttps?:\/\/\S+/gi, 'link')
    .replace(voiceCleanupPattern, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const pickPreferredVoice = (voices: SpeechSynthesisVoiceLike[]) => {
  const englishVoices = voices.filter((voice) => /en(-|_)?/i.test(voice.lang || ''));
  const preferredFemaleNames = [
    'female',
    'samantha',
    'victoria',
    'karen',
    'susan',
    'tessa',
    'serena',
    'allison',
    'zira',
    'google us english',
    'google uk english female',
  ];

  const byName = [...englishVoices, ...voices].find((voice) => {
    const voiceName = (voice.name || '').toLowerCase();
    return preferredFemaleNames.some((name) => voiceName.includes(name));
  });

  return byName || englishVoices.find((voice) => voice.default) || voices.find((voice) => voice.default) || englishVoices[0] || voices[0] || null;
};

const VoiceAgent = () => {
  const [sessionActive, setSessionActive] = useState(false);
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [supportsSpeechRecognition, setSupportsSpeechRecognition] = useState(true);
  const [supportsSpeechSynthesis, setSupportsSpeechSynthesis] = useState(true);
  const [preferredVoice, setPreferredVoice] = useState<SpeechSynthesisVoiceLike | null>(null);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<VoiceMessage[]>([]);

  const messagesRef = useRef(messages);
  const recognitionRef = useRef<RecognitionInstance | null>(null);
  const sessionActiveRef = useRef(false);
  const manualStopRef = useRef(false);
  const isSendingRef = useRef(false);
  const speechSpeakingRef = useRef(false);
  const lastTranscriptRef = useRef('');
  const restartTimerRef = useRef<number | null>(null);
  const startRecognitionRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    sessionActiveRef.current = sessionActive;
  }, [sessionActive]);

  useEffect(() => {
    isSendingRef.current = phase === 'thinking';
  }, [phase]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const windowWithSpeech = window as typeof window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };

    setSupportsSpeechRecognition(Boolean(windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition));
    setSupportsSpeechSynthesis('speechSynthesis' in window);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !supportsSpeechSynthesis || !('speechSynthesis' in window)) {
      return;
    }

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices() as SpeechSynthesisVoiceLike[];
      const chosenVoice = pickPreferredVoice(voices);

      if (chosenVoice) {
        setPreferredVoice(chosenVoice);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, [supportsSpeechSynthesis]);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      if (restartTimerRef.current) {
        window.clearTimeout(restartTimerRef.current);
      }
      recognitionRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const scheduleRecognitionRestart = useCallback(() => {
    if (!sessionActiveRef.current || manualStopRef.current || isSendingRef.current) {
      return;
    }

    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
    }

    restartTimerRef.current = window.setTimeout(() => {
      if (sessionActiveRef.current && !manualStopRef.current && !recognitionRef.current && !isSendingRef.current) {
        startRecognitionRef.current();
      }
    }, 150);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !supportsSpeechSynthesis || !('speechSynthesis' in window)) {
        return;
      }

      const cleanedText = cleanSpeechText(text);
      if (!cleanedText) {
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleanedText);
      utterance.lang = 'en-US';
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      utterance.onstart = () => {
        speechSpeakingRef.current = true;
        setPhase('speaking');
      };
      utterance.onend = () => {
        speechSpeakingRef.current = false;
        if (!sessionActiveRef.current || manualStopRef.current) {
          setPhase('idle');
          return;
        }

        setPhase('listening');
        scheduleRecognitionRestart();
      };
      utterance.onerror = () => {
        speechSpeakingRef.current = false;
        if (sessionActiveRef.current && !manualStopRef.current) {
          setPhase('listening');
          scheduleRecognitionRestart();
          return;
        }

        setPhase('idle');
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
    [preferredVoice, scheduleRecognitionRestart, supportsSpeechSynthesis]
  );

  const submitMessage = useCallback(
    async (text: string) => {
      const trimmedText = text.trim();
      if (!trimmedText || isSendingRef.current) {
        return;
      }

      setError('');
      setPhase('thinking');
      isSendingRef.current = true;
      setMessages((currentMessages) => [...currentMessages, { role: 'user', content: trimmedText }]);

      try {
        const conversation = [...messagesRef.current.slice(-6), { role: 'user' as const, content: trimmedText }];
        const response = await fetch('/api/voice', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ messages: conversation }),
        });

        if (!response.ok) {
          throw new Error('Voice assistant request failed.');
        }

        const data = (await response.json()) as VoiceApiResponse;
        const assistantMessage = data.content?.trim() || 'Sorry, I could not respond right now.';

        setMessages((currentMessages) => [...currentMessages, { role: 'assistant', content: assistantMessage }]);
        speak(assistantMessage);
      } catch (requestError) {
        const fallbackMessage = 'Sorry, I could not connect right now.';
        setError(fallbackMessage);
        setPhase('error');
        setMessages((currentMessages) => [...currentMessages, { role: 'assistant', content: fallbackMessage }]);
        console.error(requestError);
      } finally {
        isSendingRef.current = false;
      }
    },
    [speak]
  );

  const startRecognition = useCallback(async () => {
    if (!sessionActiveRef.current || manualStopRef.current || isSendingRef.current) {
      return;
    }

    if (!supportsSpeechRecognition) {
      setError('Voice input is not supported in this browser.');
      setPhase('error');
      return;
    }

    const windowWithSpeech = window as typeof window & {
      SpeechRecognition?: RecognitionConstructor;
      webkitSpeechRecognition?: RecognitionConstructor;
    };

    const SpeechRecognition = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser.');
      setPhase('error');
      return;
    }

    if (recognitionRef.current) {
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onresult = (event: RecognitionEventLike) => {
      const spokenText = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim();

      if (!spokenText || spokenText === lastTranscriptRef.current) {
        return;
      }

      lastTranscriptRef.current = spokenText;

      if (speechSpeakingRef.current && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        speechSpeakingRef.current = false;
      }

      if (isSendingRef.current) {
        return;
      }

      void submitMessage(spokenText);
    };

    recognition.onerror = (event: RecognitionErrorLike) => {
      recognitionRef.current = null;

      if (manualStopRef.current) {
        return;
      }

      const isBlocked = event?.error === 'not-allowed' || event?.error === 'service-not-allowed';
      setError(isBlocked ? 'Microphone access was blocked.' : 'Voice input stopped unexpectedly.');
      setPhase('error');
    };

    recognition.onend = () => {
      recognitionRef.current = null;

      if (manualStopRef.current || !sessionActiveRef.current) {
        setPhase('idle');
        return;
      }

      if (isSendingRef.current) {
        setPhase('thinking');
        return;
      }

      if (speechSpeakingRef.current) {
        setPhase('speaking');
        return;
      }

      setPhase('listening');
      scheduleRecognitionRestart();
    };

    recognitionRef.current = recognition;
    setPhase('listening');
    try {
      recognition.start();
    } catch (startError) {
      recognitionRef.current = null;
      setError('Voice input could not start.');
      setPhase('error');
      console.error(startError);
    }
  }, [scheduleRecognitionRestart, submitMessage, supportsSpeechRecognition]);

  useEffect(() => {
    startRecognitionRef.current = startRecognition;
  }, [startRecognition]);

  const startSession = useCallback(() => {
    if (sessionActiveRef.current) {
      return;
    }

    manualStopRef.current = false;
    sessionActiveRef.current = true;
    setSessionActive(true);
    setPhase('listening');
    setError('');
    setMessages([]);
    lastTranscriptRef.current = '';
    void startRecognition();
  }, [startRecognition]);

  const stopSession = useCallback(() => {
    manualStopRef.current = true;
    sessionActiveRef.current = false;
    setSessionActive(false);
    setPhase('idle');
    setError('');
    lastTranscriptRef.current = '';

    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }

    recognitionRef.current?.abort();
    recognitionRef.current = null;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    speechSpeakingRef.current = false;
    isSendingRef.current = false;
  }, []);

  const toggleSession = useCallback(() => {
    if (sessionActiveRef.current) {
      stopSession();
      return;
    }

    startSession();
  }, [startSession, stopSession]);

  const buttonState = useMemo(() => {
    if (!sessionActive) {
      return {
        icon: FiMic,
        className: 'border-ink bg-ink shadow-black/20',
        label: 'Start voice call',
      };
    }

    if (phase === 'thinking') {
      return {
        icon: FaRobot,
        className: 'border-ink bg-neutral-700 shadow-black/20',
        label: 'Thinking',
      };
    }

    if (phase === 'speaking') {
      return {
        icon: FiVolume2,
        className: 'border-ink bg-neutral-800 shadow-black/20',
        label: 'Speaking',
      };
    }

    if (phase === 'error') {
      return {
        icon: FiX,
        className: 'border-signal bg-signal shadow-black/20',
        label: 'Voice error',
      };
    }

    return {
      icon: FiMic,
      className: 'border-signal bg-signal shadow-black/20 animate-pulse',
      label: 'Listening',
    };
  }, [phase, sessionActive]);

  const StateIcon = buttonState.icon;

  return (
    <button
      type="button"
      onClick={toggleSession}
      className={`fixed bottom-4 right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-none border text-white shadow-2xl transition-transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 ${buttonState.className}`}
      aria-label={sessionActive ? 'End voice call' : 'Start voice call'}
      title={error ? `${buttonState.label}. ${error}` : buttonState.label}
    >
      <StateIcon className={phase === 'listening' ? 'animate-pulse' : phase === 'thinking' || phase === 'speaking' ? 'animate-pulse' : ''} size={22} />
      <span className="sr-only">
        {sessionActive ? 'Voice call active. Click to end the session.' : 'Voice call ready. Click to start.'}
      </span>
    </button>
  );
};

export default VoiceAgent;
