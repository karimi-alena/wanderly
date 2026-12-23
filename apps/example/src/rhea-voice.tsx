// Rhea's Russian speaking voice: the choice (saved on the phone) and the spoken previews.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { apiUrl, speechSource } from './api';
import { load, save } from './storage';

// The API only accepts these names (apps/api/lib/voices.ts); their labels are in i18n.tsx.
export const russianVoices = ['natalia', 'olga', 'polina'] as const;
export type RussianVoice = (typeof russianVoices)[number];
const DEFAULT_VOICE: RussianVoice = 'natalia';

// Spoken, never shown, and always Russian. "Рея" so the voice says the name right.
const SAMPLE = 'Привет, я Рея. Рада тебя слышать! Как ты сегодня?';
const START_TIMEOUT_MS = 10_000;

type VoiceState = { voice: RussianVoice; setVoice: (voice: RussianVoice) => void };

const VoiceContext = createContext<VoiceState | null>(null);

export function RheaVoiceProvider({ children }: { children: ReactNode }) {
  const [voice, setVoiceState] = useState<RussianVoice>(DEFAULT_VOICE);
  useEffect(() => {
    load<RussianVoice>('voice').then((saved) => {
      if (saved && russianVoices.includes(saved)) setVoiceState(saved);
    });
  }, []);
  const value = useMemo<VoiceState>(
    () => ({
      voice,
      setVoice: (v) => {
        setVoiceState(v);
        save('voice', v);
      },
    }),
    [voice],
  );
  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useRheaVoice(): VoiceState {
  const state = useContext(VoiceContext);
  if (!state) throw new Error('useRheaVoice() must be used inside <RheaVoiceProvider>.');
  return state;
}

/** Plays one voice's sample at a time. toggle() starts a sample, or stops it if it's the one playing. */
export function useVoicePreview() {
  const [playing, setPlaying] = useState<RussianVoice | null>(null);
  const [problem, setProblem] = useState<'unavailable' | 'failed' | null>(null);
  const player = useRef<AudioPlayer | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Goes up on every start and stop, so a sample still starting knows it's no longer wanted.
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current += 1;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    player.current?.remove();
    player.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  const toggle = async (voice: RussianVoice) => {
    stop();
    setProblem(null);
    if (playing === voice) return setPlaying(null);
    if (!apiUrl) return setProblem('unavailable');
    const mine = run.current;
    const end = (failed: boolean) => {
      if (run.current !== mine) return;
      stop();
      setPlaying(null);
      if (failed) setProblem('failed');
    };
    setPlaying(voice);
    try {
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (run.current !== mine) return;
      const p = createAudioPlayer(speechSource(SAMPLE, 'ru', voice));
      player.current = p;
      p.addListener('playbackStatusUpdate', (st) => {
        if (st.didJustFinish) end(false);
      });
      p.play();
      timer.current = setTimeout(() => {
        if (p.currentTime === 0) end(true);
      }, START_TIMEOUT_MS);
    } catch (e) {
      console.warn('Could not play the voice preview', e);
      end(true);
    }
  };

  return { playing, problem, toggle };
}
