import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAudioTtsResult {
  isSupported: boolean;
  isSpeaking: boolean;
  activeRate: 1 | 0.7 | null;
  voices: SpeechSynthesisVoice[];
  speak: (
    text: string,
    lang: string,
    options?: { rate?: 1 | 0.7; voiceURI?: string },
  ) => void;
  stop: () => void;
}

function checkSpeechSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!checkSpeechSupport()) {
    return [];
  }
  try {
    return window.speechSynthesis.getVoices();
  } catch {
    return [];
  }
}

function resolveVoice(
  voices: SpeechSynthesisVoice[],
  lang: string,
  voiceURI?: string,
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) {
    return undefined;
  }

  if (voiceURI) {
    const exactUri = voices.find((v) => v.voiceURI === voiceURI);
    if (exactUri) {
      return exactUri;
    }
  }

  const normalizedLang = lang.toLowerCase();
  const exactLang = voices.find((v) => v.lang.toLowerCase() === normalizedLang);
  if (exactLang) {
    return exactLang;
  }

  const baseLang = normalizedLang.split('-')[0];
  if (baseLang) {
    const prefixMatch = voices.find((v) =>
      v.lang.toLowerCase().startsWith(`${baseLang}-`) ||
      v.lang.toLowerCase() === baseLang,
    );
    if (prefixMatch) {
      return prefixMatch;
    }
  }

  return undefined;
}

export function useAudioTts(): UseAudioTtsResult {
  const isSupported = checkSpeechSupport();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    getAvailableVoices(),
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeRate, setActiveRate] = useState<1 | 0.7 | null>(null);

  const voicesRef = useRef<SpeechSynthesisVoice[]>(voices);
  const requestIdRef = useRef(0);

  useEffect(() => {
    voicesRef.current = voices;
  }, [voices]);

  useEffect(() => {
    if (!isSupported) {
      return;
    }

    const synth = window.speechSynthesis;
    const handleVoicesChanged = () => {
      const updated = getAvailableVoices();
      voicesRef.current = updated;
      setVoices(updated);
    };

    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handleVoicesChanged);
      return () => {
        synth.removeEventListener('voiceschanged', handleVoicesChanged);
      };
    }

    const previousHandler = synth.onvoiceschanged;
    synth.onvoiceschanged = handleVoicesChanged;
    return () => {
      if (synth.onvoiceschanged === handleVoicesChanged) {
        synth.onvoiceschanged = previousHandler;
      }
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    requestIdRef.current += 1;
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel exceptions when synthesis is unavailable
      }
    }
    setIsSpeaking(false);
    setActiveRate(null);
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [isSupported]);

  const speak = useCallback(
    (
      text: string,
      lang: string,
      options?: { rate?: 1 | 0.7; voiceURI?: string },
    ) => {
      const trimmed = text.trim();
      if (!isSupported || !trimmed) {
        return;
      }

      const synth = window.speechSynthesis;
      const rate: 1 | 0.7 = options?.rate ?? 1;
      requestIdRef.current += 1;
      const currentRequestId = requestIdRef.current;

      try {
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(trimmed);
        utterance.lang = lang;
        utterance.rate = rate;

        const currentVoices =
          voicesRef.current.length > 0 ? voicesRef.current : getAvailableVoices();
        const chosenVoice = resolveVoice(currentVoices, lang, options?.voiceURI);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        utterance.onstart = () => {
          if (requestIdRef.current === currentRequestId) {
            setIsSpeaking(true);
            setActiveRate(rate);
          }
        };

        utterance.onend = () => {
          if (requestIdRef.current === currentRequestId) {
            setIsSpeaking(false);
            setActiveRate(null);
          }
        };

        utterance.onerror = () => {
          if (requestIdRef.current === currentRequestId) {
            setIsSpeaking(false);
            setActiveRate(null);
          }
        };

        setIsSpeaking(true);
        setActiveRate(rate);
        synth.speak(utterance);
      } catch {
        if (requestIdRef.current === currentRequestId) {
          setIsSpeaking(false);
          setActiveRate(null);
        }
      }
    },
    [isSupported],
  );

  return {
    isSupported,
    isSpeaking,
    activeRate,
    voices,
    speak,
    stop,
  };
}
