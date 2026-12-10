import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiUrl, askRheaApi, transcribeVoice, type ApiTurn } from './api';
import { useI18n } from './i18n';
import { parseIsoDate, useProfile } from './profile';
import { replyTo, type RheaReply } from './rhea';
import { load, save } from './storage';
import { formatSeconds, type VoiceNote } from './voice';

export type Message = {
  id: string;
  from: 'me' | 'rhea' | 'system';
  text?: string;
  voice?: { duration: string; transcript?: string };
  replies?: string[];
};

type ChatState = {
  messages: Message[];
  thinking: boolean;
  send: (text: string) => void;
  /** Sends a recorded voice note: transcribed by the API, then Rhea answers what was said.
   * Without the API (demo mode) it uses a scripted transcript. */
  sendVoice: (note: VoiceNote) => void;
  /** Speaking mode: adds what was said (already transcribed) and returns Rhea's reply to read aloud. */
  talk: (transcript: string, seconds: number) => Promise<string>;
  /** Empties the conversation (after "Delete my data"). */
  clear: () => void;
};

const HISTORY_LIMIT = 200;

const ChatContext = createContext<ChatState | null>(null);
let seq = 0;
// Unique across app restarts, since saved messages come back with their ids.
const id = () => `${Date.now().toString(36)}-${++seq}`;

export function ChatProvider({ children }: { children: ReactNode }) {
  const profile = useProfile();
  const { name, cycle } = profile;
  const { s, lang, formatShort } = useI18n();
  const greeting = (): Message[] => [{ id: id(), from: 'rhea', text: s.greeting(name) }];
  const [messages, setMessages] = useState<Message[] | null>(null);
  useEffect(() => {
    load<Message[]>('chat').then((saved) => setMessages(saved?.length ? saved : greeting()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (messages) save('chat', messages.slice(-HISTORY_LIMIT));
  }, [messages]);
  // After onboarding, a reset or a language change: refresh the greeting if nothing was said yet.
  useEffect(() => {
    setMessages((m) => (m && m.length <= 1 && m.every((x) => x.from === 'rhea') ? greeting() : m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, lang]);
  const [thinking, setThinking] = useState(false);

  const demoAnswer = useCallback(
    (said: string) =>
      replyTo(s, said, cycle).map((r: RheaReply): Message => ({ id: id(), from: 'rhea', text: r.text, voice: r.voice, replies: r.replies })),
    [s, cycle],
  );

  /** Asks the real Rhea when the API is configured, otherwise uses the demo lines. */
  const answer = useCallback(
    async (said: string, history: Message[]) => {
      setThinking(true);
      let out: Message[];
      if (apiUrl) {
        try {
          const turns: ApiTurn[] = history
            .filter((m) => m.from !== 'system')
            .map((m) => ({ from: m.from as 'me' | 'rhea', text: m.text ?? m.voice?.transcript ?? '' }));
          const a = await askRheaApi(turns, profile, lang);
          out = [];
          for (const mem of a.memories) {
            const date = mem.date ? parseIsoDate(mem.date) : null;
            profile.remember(mem.label, date, mem.plan);
            out.push({ id: id(), from: 'system', text: s.saved(`${mem.label}${date ? ` · ${formatShort(date)}` : ''}`) });
          }
          out.push({ id: id(), from: 'rhea', text: a.reply, replies: a.quickReplies });
        } catch (e) {
          console.warn('Rhea API failed, using a demo reply:', e);
          out = demoAnswer(said);
        }
      } else {
        await new Promise((r) => setTimeout(r, 900));
        out = demoAnswer(said);
      }
      setMessages((m) => [...(m ?? []), ...out]);
      setThinking(false);
      return out.filter((m) => m.from === 'rhea' && m.text).map((m) => m.text).join(' ');
    },
    [profile, demoAnswer, lang, s, formatShort],
  );

  const value = useMemo<ChatState>(
    () => ({
      messages: messages ?? [],
      clear: () => setMessages(greeting()),
      thinking,
      send: (text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        const mine: Message = { id: id(), from: 'me', text: trimmed };
        setMessages((m) => [...(m ?? []), mine]);
        answer(trimmed, [...(messages ?? []), mine]);
      },
      talk: (transcript, seconds) => {
        const mine: Message = { id: id(), from: 'me', voice: { duration: formatSeconds(seconds), transcript } };
        setMessages((m) => [...(m ?? []), mine]);
        return answer(transcript, [...(messages ?? []), mine]);
      },
      sendVoice: async (note) => {
        const duration = formatSeconds(note.seconds);
        if (!apiUrl) {
          const mine: Message = { id: id(), from: 'me', voice: { duration, transcript: s.voiceDemo } };
          setMessages((m) => [...(m ?? []), mine]);
          answer(s.voiceDemo, [...(messages ?? []), mine]);
          return;
        }
        // Shown straight away; the transcript fills in when it's back.
        const mine: Message = { id: id(), from: 'me', voice: { duration } };
        setMessages((m) => [...(m ?? []), mine]);
        setThinking(true);
        let transcript = '';
        try {
          transcript = (await transcribeVoice(note.uri, lang)).trim();
        } catch (e) {
          console.warn('Voice transcription failed:', e);
        }
        console.warn('[voice] heard:', transcript || '(nothing)');
        if (!transcript) {
          setThinking(false);
          setMessages((m) => [...(m ?? []), { id: id(), from: 'system', text: s.voiceFailed }]);
          return;
        }
        const heard: Message = { ...mine, voice: { duration, transcript } };
        setMessages((m) => (m ?? []).map((x) => (x.id === mine.id ? heard : x)));
        answer(transcript, [...(messages ?? []), heard]);
      },
    }),
    [messages, thinking, answer, s, lang],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatState {
  const c = useContext(ChatContext);
  if (!c) throw new Error('useChat() must be used inside <ChatProvider>.');
  return c;
}
