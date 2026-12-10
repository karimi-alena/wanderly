// POST /api/transcribe?lang=en|ru — the Rhea app sends a voice note's audio; Deepgram turns it into text.
// The Deepgram key lives only here, as the DEEPGRAM_API_KEY environment variable on Vercel.
import { json, knownApp, preflight } from '../lib/http.js';

const LANGUAGES = new Set(['en', 'ru']);
// Vercel functions take request bodies up to 4.5 MB; a minute of voice note is well under 1 MB.
const MAX_BYTES = 4 * 1024 * 1024;

export function OPTIONS() {
  return preflight();
}

export async function POST(request: Request) {
  const key = process.env.DEEPGRAM_API_KEY;
  if (!key) return json(503, { error: 'Voice messages are not set up yet: add DEEPGRAM_API_KEY on Vercel.' });
  if (!knownApp(request)) return json(401, { error: 'Unknown app.' });

  const lang = new URL(request.url).searchParams.get('lang') ?? 'en';
  // The phone uploads the recording as a file (multipart form, field "audio"); raw audio also works.
  let audio: ArrayBuffer;
  let type = request.headers.get('Content-Type') || 'application/octet-stream';
  try {
    if (type.startsWith('multipart/form-data')) {
      const file = (await request.formData()).get('audio');
      if (!file || typeof file === 'string') return json(400, { error: 'No audio.' });
      audio = await file.arrayBuffer();
      type = file.type || 'application/octet-stream';
    } else {
      audio = await request.arrayBuffer();
    }
  } catch (e) {
    console.error('Could not read the upload', e);
    return json(400, { error: 'Could not read the audio.' });
  }
  if (!audio.byteLength) return json(400, { error: 'No audio.' });
  if (audio.byteLength > MAX_BYTES) return json(413, { error: 'That voice message is too long.' });

  const params = new URLSearchParams({ model: 'nova-3', language: LANGUAGES.has(lang) ? lang : 'en', smart_format: 'true' });
  // People talk to Rhea by name; without the hint it's often heard as "Raya".
  params.append('keyterm', 'Rhea');
  let res: Response;
  try {
    res = await fetch(`https://api.deepgram.com/v1/listen?${params}`, {
      method: 'POST',
      headers: { Authorization: `Token ${key}`, 'Content-Type': type },
      body: audio,
    });
  } catch (e) {
    console.error('Deepgram unreachable', e);
    return json(502, { error: 'Could not reach the transcription service.' });
  }
  if (!res.ok) {
    console.error(`Deepgram error ${res.status}: ${(await res.text()).slice(0, 300)}`);
    if (res.status === 401 || res.status === 403) return json(503, { error: 'Voice messages are not set up yet.' });
    return json(502, { error: 'Could not transcribe that.' });
  }
  const data = (await res.json()) as {
    metadata?: { duration?: number };
    results?: { channels?: { alternatives?: { transcript?: string }[] }[] };
  };
  return json(200, {
    transcript: (data.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? '').trim(),
    duration: data.metadata?.duration ?? null,
  });
}
