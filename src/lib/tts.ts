import { useCallback, useEffect, useRef, useState } from 'react';
import { create } from 'zustand';

/**
 * Arabic read-aloud via the Web Speech API (ar-SA) with word highlighting.
 * If no Arabic voice is installed (or boundary events never fire), the word
 * highlight still plays on a timer so the experience looks the same.
 */
interface VoiceState { checked: boolean; hasArabic: boolean; voiceName: string | null }
export const useVoiceInfo = create<VoiceState>(() => ({ checked: false, hasArabic: false, voiceName: null }));

function pickArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'ar-SA') ?? voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ?? null;
}

/** Called once at startup: voices load asynchronously in most browsers. */
export function initVoiceDetection() {
  if (typeof speechSynthesis === 'undefined') {
    useVoiceInfo.setState({ checked: true, hasArabic: false });
    return;
  }
  const update = () => {
    const v = pickArabicVoice();
    const voicesLoaded = speechSynthesis.getVoices().length > 0;
    useVoiceInfo.setState({ checked: voicesLoaded || useVoiceInfo.getState().checked, hasArabic: !!v, voiceName: v?.name ?? null });
  };
  update();
  speechSynthesis.addEventListener?.('voiceschanged', update);
  // Some browsers never fire voiceschanged when there are no voices.
  setTimeout(() => {
    update();
    useVoiceInfo.setState({ checked: true });
  }, 2500);
}

export function splitWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

const MS_PER_WORD = 650;

export function useReadAloud(text: string) {
  const words = splitWords(text);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const gotBoundary = useRef(false);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const stop = useCallback(() => {
    clearTimers();
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    setPlaying(false);
    setActive(-1);
  }, []);

  useEffect(() => stop, [text, stop]);

  const runTimedHighlight = useCallback((fromWord = 0) => {
    clearTimers();
    for (let i = fromWord; i < words.length; i++) {
      timers.current.push(setTimeout(() => setActive(i), (i - fromWord) * MS_PER_WORD));
    }
    timers.current.push(
      setTimeout(() => {
        setActive(-1);
        setPlaying(false);
      }, (words.length - fromWord) * MS_PER_WORD + 300),
    );
  }, [words.length]);

  const play = useCallback(() => {
    stop();
    setPlaying(true);
    setActive(0);
    const voice = pickArabicVoice();
    if (!voice || typeof SpeechSynthesisUtterance === 'undefined') {
      runTimedHighlight(0);
      return;
    }
    // Map char offsets → word index for boundary events.
    const starts: number[] = [];
    let idx = 0;
    for (const w of words) {
      idx = text.indexOf(w, idx);
      starts.push(idx);
      idx += w.length;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA';
    u.voice = voice;
    u.rate = 0.8;
    gotBoundary.current = false;
    u.onboundary = (e) => {
      gotBoundary.current = true;
      let wi = 0;
      for (let i = 0; i < starts.length; i++) if (starts[i] <= e.charIndex) wi = i;
      setActive(wi);
    };
    u.onend = () => {
      clearTimers();
      setActive(-1);
      setPlaying(false);
    };
    u.onerror = () => runTimedHighlight(0);
    speechSynthesis.speak(u);
    // Voices without boundary events: fall back to timed highlight while audio plays.
    timers.current.push(setTimeout(() => !gotBoundary.current && runTimedHighlight(1), MS_PER_WORD));
  }, [stop, runTimedHighlight, text, words]);

  return { words, active, playing, play, stop };
}

/** Speak a short prompt (exercise instructions). Silent if no Arabic voice. */
export function speakShort(text: string) {
  const voice = pickArabicVoice();
  if (!voice || typeof SpeechSynthesisUtterance === 'undefined') return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-SA';
  u.voice = voice;
  u.rate = 0.85;
  speechSynthesis.speak(u);
}
