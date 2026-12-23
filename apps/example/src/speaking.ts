// Speaking mode: a hands-free conversation. Listen → you stop talking → transcribe → Rhea answers
// out loud → listen again. Uses the same API as voice messages (Deepgram) plus /api/speak.
import { createAudioPlayer, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiUrl, speechSource, transcribeVoice, withTimeout } from './api';
import { useChat } from './chat';
import { useI18n } from './i18n';
import { useRheaVoice } from './rhea-voice';

export type SpeakingState = 'starting' | 'listening' | 'thinking' | 'speaking' | 'muted' | 'denied' | 'unavailable';

// Louder than this (dBFS) counts as talking; quieter, as silence.
const SPEECH_DB = -38;
// This much quiet after you've spoken ends your turn.
const END_OF_TURN_MS = 1400;
// A turn never runs longer than this.
const MAX_TURN_MS = 60_000;
const TICK_MS = 100;

export function useSpeakingMode() {
  const { lang } = useI18n();
  const { talk } = useChat();
  const { voice } = useRheaVoice();
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const [state, setState] = useState<SpeakingState>(apiUrl ? 'starting' : 'unavailable');
  // 0–1, how loud you are right now (drives the rings while listening).
  const [level, setLevel] = useState(0);
  // Without a volume meter (the web preview), you tap to end your turn.
  const [manual, setManual] = useState(false);
  const [heard, setHeard] = useState('');
  // A short note when something went wrong on the last turn ("didn't catch that", "no connection").
  const [note, setNote] = useState<'notHeard' | 'failed' | null>(null);

  const alive = useRef(true);
  const stateRef = useRef(state);
  stateRef.current = state;
  const talkRef = useRef(talk);
  talkRef.current = talk;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  // The interval and async steps call the latest versions of these.
  const finishRef = useRef<() => void>(() => {});
  const manualRef = useRef(manual);
  manualRef.current = manual;
  const player = useRef<AudioPlayer | null>(null);
  const turn = useRef({ startedAt: 0, spoke: false, lastLoud: 0 });

  const clearTimer = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  const stopPlayer = () => {
    player.current?.remove();
    player.current = null;
  };

  const listen = useCallback(async () => {
    if (!alive.current) return;
    try {
      console.log('[speaking] starting the microphone');
      const { granted } = await withTimeout(requestRecordingPermissionsAsync(), 30_000, 'mic permission never answered');
      if (!granted) return setState('denied');
      await withTimeout(setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }), 5_000, 'audio mode hung');
      await withTimeout(recorder.prepareToRecordAsync(), 5_000, 'prepareToRecord hung');
      recorder.record();
    } catch (e) {
      console.warn('Speaking mode: could not listen', e);
      return setState('denied');
    }
    turn.current = { startedAt: Date.now(), spoke: false, lastLoud: Date.now() };
    console.log('[speaking] listening');
    setState('listening');
    clearTimer();
    timer.current = setInterval(() => {
      const { metering } = recorder.getStatus();
      const now = Date.now();
      if (metering === undefined) {
        // No meter on this platform: wait for a tap instead.
        setManual(true);
        return;
      }
      setLevel(Math.max(0, Math.min(1, (metering + 60) / 45)));
      if (metering > SPEECH_DB) {
        turn.current.spoke = true;
        turn.current.lastLoud = now;
      }
      const done = turn.current.spoke && now - turn.current.lastLoud > END_OF_TURN_MS;
      if (done || now - turn.current.startedAt > MAX_TURN_MS) finishRef.current();
    }, TICK_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorder]);

  const speak = useCallback(
    async (text: string) => {
      if (!alive.current) return;
      if (!text) return listen();
      setState('speaking');
      console.log('[speaking] speaking', text.length, 'chars');
      try {
        // Recording mode would play through the quiet earpiece on iPhone.
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        const p = createAudioPlayer(speechSource(text, lang, voice));
        player.current = p;
        p.addListener('playbackStatusUpdate', (st) => {
          if (st.didJustFinish && player.current === p) {
            stopPlayer();
            if (stateRef.current === 'speaking') listen();
          }
        });
        p.play();
        // If the voice never starts (bad connection), don't leave Rhea stuck "speaking".
        setTimeout(() => {
          if (player.current === p && !p.playing && p.currentTime === 0) {
            console.warn('[speaking] voice did not start');
            stopPlayer();
            setNote('failed');
            if (stateRef.current === 'speaking') listen();
          }
        }, 10_000);
      } catch (e) {
        console.warn('Speaking mode: could not play', e);
        listen();
      }
    },
    [lang, voice, listen],
  );

  const finishTurn = useCallback(async () => {
    clearTimer();
    setLevel(0);
    const seconds = (Date.now() - turn.current.startedAt) / 1000;
    try {
      await recorder.stop();
    } catch {
      return listen();
    }
    if (!alive.current || stateRef.current !== 'listening') return;
    const uri = recorder.uri;
    if (!uri || (!turn.current.spoke && !manualRef.current)) return listen();
    setState('thinking');
    console.log('[speaking] turn ended after', seconds.toFixed(1), 's, transcribing');
    let said = '';
    try {
      said = (await transcribeVoice(uri, lang)).trim();
    } catch (e) {
      console.warn('[speaking] transcription failed', e);
      if (alive.current) setNote('failed');
      return listen();
    }
    if (!alive.current) return;
    console.log('[speaking] heard:', said || '(nothing)');
    if (!said) {
      setNote('notHeard');
      return listen();
    }
    setNote(null);
    setHeard(said);
    const reply = await talkRef.current(said, seconds);
    console.log('[speaking] reply:', reply ? `${reply.length} chars` : '(none)');
    speak(reply);
  }, [recorder, lang, listen, speak]);
  finishRef.current = finishTurn;

  /** Mute stops listening (and cuts Rhea off); unmute listens again. */
  const toggleMute = useCallback(async () => {
    if (stateRef.current === 'muted') return listen();
    clearTimer();
    stopPlayer();
    setLevel(0);
    setState('muted');
    try {
      await recorder.stop();
    } catch {}
  }, [listen, recorder]);

  /** Tap while Rhea speaks: stop her and listen. Tap while listening without a meter: send. */
  const tap = useCallback(() => {
    if (stateRef.current === 'speaking') {
      stopPlayer();
      listen();
    } else if (stateRef.current === 'listening' && manual) {
      turn.current.spoke = true;
      finishTurn();
    }
  }, [listen, finishTurn, manual]);

  useEffect(() => {
    alive.current = true;
    if (apiUrl) listen();
    return () => {
      alive.current = false;
      clearTimer();
      stopPlayer();
      recorder.stop().catch(() => {});
      setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { state, level, heard, note, manual, toggleMute, tap };
}
