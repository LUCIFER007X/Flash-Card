import { useCallback, useEffect, useRef, useState } from 'react';

export const CLOUD_VOICE_URI = '__cloud_tts__';
const TTS_AUDIO_CACHE_NAME = 'flashcard-tts-audio-v1';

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

function checkWebSpeechSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function checkHtmlAudioSupport(): boolean {
  return typeof window !== 'undefined' && typeof Audio !== 'undefined';
}

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!checkWebSpeechSupport()) {
    return [];
  }
  try {
    return window.speechSynthesis.getVoices();
  } catch {
    return [];
  }
}

export function resolveNativeVoice(
  voices: SpeechSynthesisVoice[],
  lang: string,
  voiceURI?: string,
): SpeechSynthesisVoice | undefined {
  if (voices.length === 0) {
    return undefined;
  }

  if (voiceURI && voiceURI !== CLOUD_VOICE_URI) {
    const exactUri = voices.find((v) => v.voiceURI === voiceURI);
    if (exactUri) {
      return exactUri;
    }
  }

  const normalizedLang = lang.trim().toLowerCase().replace(/_/g, '-');
  const exactLang = voices.find(
    (v) => v.lang.trim().toLowerCase().replace(/_/g, '-') === normalizedLang,
  );
  if (exactLang) {
    return exactLang;
  }

  const baseLang = normalizedLang.split('-')[0];
  if (baseLang) {
    const prefixMatch = voices.find((v) => {
      const vLang = v.lang.trim().toLowerCase().replace(/_/g, '-');
      return vLang.startsWith(`${baseLang}-`) || vLang === baseLang;
    });
    if (prefixMatch) {
      return prefixMatch;
    }
  }

  return undefined;
}

export function hasNativeVoiceForLang(
  voices: SpeechSynthesisVoice[],
  lang: string,
): boolean {
  return resolveNativeVoice(voices, lang) !== undefined;
}

export function cleanSpeakableText(rawText: string): string {
  return rawText
    .replace(/[〜～~]+/g, ' ')
    .replace(/_{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildCloudTtsUrl(text: string, lang: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const params = new URLSearchParams({
    lang: lang.trim() || 'en-US',
    text: text.slice(0, 200),
  });
  return `${base}/api/tts?${params.toString()}`;
}

async function fetchCachedCloudAudioBlob(url: string): Promise<Blob | null> {
  const hasCacheStorage =
    typeof window !== 'undefined' && 'caches' in window && window.caches !== undefined;

  if (hasCacheStorage) {
    try {
      const cache = await window.caches.open(TTS_AUDIO_CACHE_NAME);
      const cached = await cache.match(url);
      if (cached && cached.ok) {
        const ct = cached.headers.get('content-type') ?? '';
        if (ct.includes('audio')) {
          return await cached.blob();
        }
      }

      const response = await fetch(url);
      const ct = response.headers.get('content-type') ?? '';
      if (!response.ok || !ct.includes('audio')) {
        return null;
      }

      try {
        await cache.put(url, response.clone());
      } catch {
        // Ignore storage quota errors
      }
      return await response.blob();
    } catch {
      // Fall through to direct fetch
    }
  }

  try {
    const response = await fetch(url);
    const ct = response.headers.get('content-type') ?? '';
    if (!response.ok || !ct.includes('audio')) {
      return null;
    }
    return await response.blob();
  } catch {
    return null;
  }
}

export function useAudioTts(): UseAudioTtsResult {
  const webSpeechSupported = checkWebSpeechSupport();
  const htmlAudioSupported = checkHtmlAudioSupport();
  const isSupported = webSpeechSupported || htmlAudioSupported;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    getAvailableVoices(),
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeRate, setActiveRate] = useState<1 | 0.7 | null>(null);

  const voicesRef = useRef<SpeechSynthesisVoice[]>(voices);
  const requestIdRef = useRef(0);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    voicesRef.current = voices;
  }, [voices]);

  useEffect(() => {
    if (!webSpeechSupported) {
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
  }, [webSpeechSupported]);

  const cleanupHtmlAudio = useCallback(() => {
    const audio = activeAudioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.onplay = null;
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
      activeAudioRef.current = null;
    }
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    requestIdRef.current += 1;
    cleanupHtmlAudio();
    if (webSpeechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel exceptions when synthesis is unavailable
      }
    }
    setIsSpeaking(false);
    setActiveRate(null);
  }, [cleanupHtmlAudio, webSpeechSupported]);

  useEffect(() => {
    return () => {
      // Invalidate any in-flight async Cloud TTS fetch so it cannot play after unmount.
      requestIdRef.current += 1;
      cleanupHtmlAudio();
      if (webSpeechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, [cleanupHtmlAudio, webSpeechSupported]);

  const speakViaWebSpeech = useCallback(
    (
      text: string,
      lang: string,
      rate: 1 | 0.7,
      chosenVoice: SpeechSynthesisVoice | undefined,
      currentRequestId: number,
      onFallbackToCloud?: () => void,
    ) => {
      if (!webSpeechSupported) {
        onFallbackToCloud?.();
        return;
      }

      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;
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

        utterance.onerror = (event) => {
          if (requestIdRef.current !== currentRequestId) {
            return;
          }
          const errCode = event?.error;
          if (
            onFallbackToCloud &&
            errCode !== 'canceled' &&
            errCode !== 'interrupted'
          ) {
            onFallbackToCloud();
            return;
          }
          setIsSpeaking(false);
          setActiveRate(null);
        };

        setIsSpeaking(true);
        setActiveRate(rate);
        synth.speak(utterance);
      } catch {
        if (requestIdRef.current === currentRequestId) {
          if (onFallbackToCloud) {
            onFallbackToCloud();
          } else {
            setIsSpeaking(false);
            setActiveRate(null);
          }
        }
      }
    },
    [webSpeechSupported],
  );

  const speakViaCloudTts = useCallback(
    async (
      text: string,
      lang: string,
      rate: 1 | 0.7,
      currentRequestId: number,
      fallbackToWebSpeechIfFailed: boolean,
    ) => {
      if (!htmlAudioSupported) {
        if (fallbackToWebSpeechIfFailed && webSpeechSupported) {
          speakViaWebSpeech(text, lang, rate, undefined, currentRequestId);
        } else if (requestIdRef.current === currentRequestId) {
          setIsSpeaking(false);
          setActiveRate(null);
        }
        return;
      }

      setIsSpeaking(true);
      setActiveRate(rate);

      const url = buildCloudTtsUrl(text, lang);
      const blob = await fetchCachedCloudAudioBlob(url);

      if (requestIdRef.current !== currentRequestId) {
        return;
      }

      if (!blob) {
        if (fallbackToWebSpeechIfFailed && webSpeechSupported) {
          speakViaWebSpeech(text, lang, rate, undefined, currentRequestId);
        } else {
          setIsSpeaking(false);
          setActiveRate(null);
        }
        return;
      }

      try {
        cleanupHtmlAudio();
        const objectUrl = URL.createObjectURL(blob);
        activeObjectUrlRef.current = objectUrl;

        const audio = new Audio(objectUrl);
        activeAudioRef.current = audio;
        audio.playbackRate = rate;
        if ('preservesPitch' in audio) {
          audio.preservesPitch = true;
        }

        audio.onended = () => {
          if (requestIdRef.current === currentRequestId) {
            cleanupHtmlAudio();
            setIsSpeaking(false);
            setActiveRate(null);
          }
        };

        audio.onerror = () => {
          if (requestIdRef.current !== currentRequestId) {
            return;
          }
          cleanupHtmlAudio();
          if (fallbackToWebSpeechIfFailed && webSpeechSupported) {
            speakViaWebSpeech(text, lang, rate, undefined, currentRequestId);
          } else {
            setIsSpeaking(false);
            setActiveRate(null);
          }
        };

        await audio.play();
      } catch {
        if (requestIdRef.current !== currentRequestId) {
          return;
        }
        cleanupHtmlAudio();
        if (fallbackToWebSpeechIfFailed && webSpeechSupported) {
          speakViaWebSpeech(text, lang, rate, undefined, currentRequestId);
        } else {
          setIsSpeaking(false);
          setActiveRate(null);
        }
      }
    },
    [cleanupHtmlAudio, htmlAudioSupported, speakViaWebSpeech, webSpeechSupported],
  );

  const speak = useCallback(
    (
      text: string,
      lang: string,
      options?: { rate?: 1 | 0.7; voiceURI?: string },
    ) => {
      const cleaned = cleanSpeakableText(text);
      if (!isSupported || !cleaned) {
        return;
      }

      const rate: 1 | 0.7 = options?.rate ?? 1;
      const requestedVoiceURI = options?.voiceURI?.trim() || undefined;

      requestIdRef.current += 1;
      const currentRequestId = requestIdRef.current;

      cleanupHtmlAudio();
      if (webSpeechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore cancel errors
        }
      }

      // 1. User explicitly chose Cloud TTS (universal voice for every language)
      if (requestedVoiceURI === CLOUD_VOICE_URI) {
        void speakViaCloudTts(cleaned, lang, rate, currentRequestId, true);
        return;
      }

      const currentVoices =
        voicesRef.current.length > 0 ? voicesRef.current : getAvailableVoices();
      const chosenNativeVoice = resolveNativeVoice(
        currentVoices,
        lang,
        requestedVoiceURI,
      );

      // 2. Native OS voice exists for this language -> fast offline Web Speech, with Cloud fallback on error
      if (webSpeechSupported && chosenNativeVoice) {
        speakViaWebSpeech(cleaned, lang, rate, chosenNativeVoice, currentRequestId, () => {
          void speakViaCloudTts(cleaned, lang, rate, currentRequestId, false);
        });
        return;
      }

      // 3. OS has NO native voice for this language (common for JP/KR/ZH on Windows/Linux)
      //    -> Seamlessly use Cloud TTS (/api/tts) with CacheStorage offline caching
      if (htmlAudioSupported) {
        void speakViaCloudTts(cleaned, lang, rate, currentRequestId, true);
        return;
      }

      // 4. Last resort: Web Speech without explicit voice match
      speakViaWebSpeech(cleaned, lang, rate, undefined, currentRequestId);
    },
    [
      cleanupHtmlAudio,
      htmlAudioSupported,
      isSupported,
      speakViaCloudTts,
      speakViaWebSpeech,
      webSpeechSupported,
    ],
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
