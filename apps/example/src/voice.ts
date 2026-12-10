// Hold-to-record voice notes. Works in Expo Go and in the web preview.
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { useCallback, useRef, useState } from 'react';
import { withTimeout } from './api';

export type VoiceNote = { uri: string; seconds: number };

// Shorter than this is a tap on the mic, not a message.
const MIN_SECONDS = 0.6;

export const formatSeconds = (sec: number) => {
  const s = Math.max(1, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * start() on press-in, stop() on release. stop() returns the note, or null when it was too short,
 * the microphone isn't allowed, or recording failed (see `problem`).
 */
export function useVoiceRecorder() {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'short' | 'failed' | null>(null);
  // start() is async; a quick release must wait for it before stopping.
  const starting = useRef<Promise<boolean> | null>(null);
  const startedAt = useRef(0);

  const start = useCallback(() => {
    setProblem(null);
    starting.current = (async () => {
      try {
        console.warn('[voice] asking for the microphone');
        const { granted } = await withTimeout(requestRecordingPermissionsAsync(), 30_000, 'mic permission never answered');
        if (!granted) {
          setProblem('denied');
          return false;
        }
        await withTimeout(setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }), 5_000, 'audio mode hung');
        await withTimeout(recorder.prepareToRecordAsync(), 5_000, 'prepareToRecord hung');
        recorder.record();
        startedAt.current = Date.now();
        console.warn('[voice] recording');
        setRecording(true);
        return true;
      } catch (e) {
        console.warn('Could not start recording', e);
        setProblem('failed');
        return false;
      }
    })();
  }, [recorder]);

  const stop = useCallback(async (): Promise<VoiceNote | null> => {
    const started = await (starting.current ?? Promise.resolve(false));
    starting.current = null;
    if (!started) return null;
    setRecording(false);
    try {
      await withTimeout(recorder.stop(), 5_000, 'stop hung');
      console.warn('[voice] stopped', recorder.uri);
    } catch (e) {
      console.warn('Could not stop recording', e);
      setProblem('failed');
      return null;
    } finally {
      // Back to normal playback so other sounds aren't routed for recording.
      setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    }
    const seconds = (Date.now() - startedAt.current) / 1000;
    if (seconds < MIN_SECONDS) {
      setProblem('short');
      return null;
    }
    if (!recorder.uri) {
      setProblem('failed');
      return null;
    }
    return { uri: recorder.uri, seconds };
  }, [recorder]);

  return { recording, problem, start, stop, clearProblem: () => setProblem(null) };
}
