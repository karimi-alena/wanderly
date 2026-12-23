// Rhea's speaking voices, by the name the app sends. Only these ever reach Deepgram.
// All of them: developers.deepgram.com/docs/flux-tts/voices. The Russian ones offered are the
// women's voices, because Rhea speaks about herself in the feminine ("не расслышала").
// The app's list (apps/example/src/rhea-voice.tsx) must match.
const ENGLISH = 'flux-hannah-en';
const RUSSIAN: ReadonlyMap<string, string> = new Map([
  ['natalia', 'flux-natalia-ru'],
  ['olga', 'flux-olga-ru'],
  ['polina', 'flux-polina-ru'],
]);
const DEFAULT_RUSSIAN = 'flux-natalia-ru';

/** The Deepgram model for a request. An unknown or missing voice gets the language's default. */
export function speechModel(lang: string | null, voice: string | null): string {
  if (lang !== 'ru') return ENGLISH;
  return RUSSIAN.get(voice ?? '') ?? DEFAULT_RUSSIAN;
}
