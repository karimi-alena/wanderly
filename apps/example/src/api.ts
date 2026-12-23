// Talks to Rhea's chat backend (apps/api). Configure with EXPO_PUBLIC_RHEA_API_URL in apps/example/.env;
// without it the app keeps using the demo replies in rhea.ts.
import { cycleDay, daysUntilNextPeriod, forecast, phaseFor } from '@wanderly/ui';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import type { Lang } from './i18n';
import { isoDate, type Profile } from './profile';
import type { RussianVoice } from './rhea-voice';

export const apiUrl = process.env.EXPO_PUBLIC_RHEA_API_URL;
const appKey = process.env.EXPO_PUBLIC_RHEA_APP_KEY;

export type ApiTurn = { from: 'me' | 'rhea'; text: string };
export type ApiAnswer = {
  reply: string;
  quickReplies: string[];
  memories: { label: string; date: string | null; plan?: string | null }[];
};

export async function askRheaApi(messages: ApiTurn[], profile: Profile, language: Lang): Promise<ApiAnswer> {
  const today = new Date();
  const { cycle } = profile;
  const day = cycleDay(today, cycle);
  const context = {
    name: profile.name,
    // The app's language, so Rhea answers (and writes memories and plans) in it.
    language,
    today: isoDate(today),
    cycleDay: day,
    cycleLength: cycle.cycleLength,
    phase: phaseFor(day, cycle),
    daysUntilNextPeriod: daysUntilNextPeriod(today, cycle),
    levels: forecast(day, cycle),
    events: profile.events
      .filter((e) => e.date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
      .map((e) => ({ title: e.title, date: isoDate(e.date), cycleDay: cycleDay(e.date, cycle) })),
    memories: profile.memories.map((m) => m.label),
  };
  const res = await withTimeout(
    fetch(`${apiUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(appKey ? { 'X-Rhea-App': appKey } : {}) },
      body: JSON.stringify({ messages, context }),
    }),
    45_000,
    'Rhea took too long to answer',
  );
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error ?? `Rhea API ${res.status}`);
  return body as ApiAnswer;
}

/** Sends a recorded voice note to the API, which transcribes it with Deepgram. */
export async function transcribeVoice(uri: string, language: Lang): Promise<string> {
  // Upload the raw audio. On the phone the recording is a file on disk, which Expo's File reads as
  // a Blob; on the web it's a blob: URL.
  const audio: Blob = Platform.OS === 'web' ? await (await fetch(uri)).blob() : new File(uri);
  const res = await withTimeout(
    fetch(`${apiUrl}/api/transcribe?lang=${language}`, {
      method: 'POST',
      headers: {
        'Content-Type': Platform.OS === 'web' ? audio.type || 'audio/webm' : 'audio/mp4',
        ...(appKey ? { 'X-Rhea-App': appKey } : {}),
      },
      body: audio,
    }),
    25_000,
    'Transcription timed out',
  );
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error ?? `Transcribe ${res.status}`);
  return (body.transcript as string) ?? '';
}

/** Rejects if the promise takes longer than `ms`, so a bad network never leaves Rhea waiting forever. */
export function withTimeout<T>(p: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(message)), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}

/** Where the phone's player streams Rhea's spoken reply from (MP3), with the headers it needs.
 * `voice` is her Russian voice; English has one. */
export function speechSource(text: string, language: Lang, voice: RussianVoice): { uri: string; headers?: Record<string, string> } {
  const q = new URLSearchParams({ lang: language, ...(language === 'ru' ? { voice } : {}), text });
  return { uri: `${apiUrl}/api/speak?${q}`, headers: appKey ? { 'X-Rhea-App': appKey } : undefined };
}
