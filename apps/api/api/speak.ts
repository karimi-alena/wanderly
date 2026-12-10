// GET /api/speak?lang=en|ru&text=… — Rhea's reply as speech (MP3), for the app's speaking mode.
// GET so the phone's audio player can stream it straight from the URL. Deepgram Flux TTS does the
// voice; the key lives only here, as DEEPGRAM_API_KEY on Vercel.
import { CORS, json, knownApp, preflight } from '../lib/http.js';

// Rhea's voice in each language (see developers.deepgram.com/docs/flux-tts/voices).
const VOICES: Record<string, string> = { en: 'flux-hannah-en', ru: 'flux-natalia-ru' };
// Keeps one reply from running up the bill; Rhea's replies are a few sentences.
const MAX_CHARS = 1500;

export function OPTIONS() {
  return preflight();
}

export async function GET(request: Request) {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return json(503, { error: 'Speaking mode is not set up yet: add DEEPGRAM_API_KEY on Vercel.' });
  if (!knownApp(request)) return json(401, { error: 'Unknown app.' });

  const url = new URL(request.url);
  const text = (url.searchParams.get('text') ?? '').trim().slice(0, MAX_CHARS);
  if (!text) return json(400, { error: 'No text.' });
  const model = VOICES[url.searchParams.get('lang') ?? 'en'] ?? VOICES.en;

  let res: Response;
  try {
    res = await fetch(`https://api.deepgram.com/v2/speak?model=${model}&encoding=mp3`, {
      method: 'POST',
      headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
  } catch (e) {
    console.error('Deepgram unreachable', e);
    return json(502, { error: 'Could not reach the voice service.' });
  }
  if (!res.ok || !res.body) {
    console.error(`Deepgram speak error ${res.status}: ${(await res.text()).slice(0, 300)}`);
    if (res.status === 401 || res.status === 403) return json(503, { error: 'Speaking mode is not set up yet.' });
    return json(502, { error: 'Could not speak that.' });
  }
  // Streamed through as Deepgram generates it, so playback starts sooner.
  return new Response(res.body, { status: 200, headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store', ...CORS } });
}
