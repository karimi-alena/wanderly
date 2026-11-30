import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiUrl, askRheaApi, type ApiTurn } from './api';
import { formatShort, parseIsoDate, useProfile } from './profile';
import { replyTo, type RheaReply } from './rhea';
import { load, save } from './storage';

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
  /** Demo voice message: a scripted transcript until speech-to-text is connected. */
  sendVoice: () => void;
  /** Empties the conversation (after "Delete my data"). */
  clear: () => void;
};

const HISTORY_LIMIT = 200;

const ChatContext = createContext<ChatState | null>(null);
let seq = 0;
// Unique across app restarts, since saved messages come back with their ids.
const id = () => `${Date.now().toString(36)}-${++seq}`;

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

export function ChatProvider({ children }: { children: ReactNode }) {
  const profile = useProfile();
  const { name, cycle, events } = profile;
  const greeting = (): Message[] => [
    { id: id(), from: 'rhea', text: `Hi${name ? ` ${name}` : ''} 💗 I'm here whenever you need me. How are you feeling today?` },
  ];
  const [messages, setMessages] = useState<Message[] | null>(null);
  useEffect(() => {
    load<Message[]>('chat').then((saved) => setMessages(saved?.length ? saved : greeting()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (messages) save('chat', messages.slice(-HISTORY_LIMIT));
  }, [messages]);
  // After onboarding (or a reset) the name changes: refresh the greeting if nothing was said yet.
  useEffect(() => {
    setMessages((m) => (m && m.length <= 1 && m.every((x) => x.from === 'rhea') ? greeting() : m));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);
  const [thinking, setThinking] = useState(false);
  const [voiceCount, setVoiceCount] = useState(0);

  const demoAnswer = useCallback(
    (said: string) =>
      replyTo(said, cycle, events).map((r: RheaReply): Message =>
        r.memory ? { id: id(), from: 'system', text: r.memory } : { id: id(), from: 'rhea', text: r.text, voice: r.voice, replies: r.replies },
      ),
    [cycle, events],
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
          const a = await askRheaApi(turns, profile);
          out = [];
          for (const mem of a.memories) {
            const date = mem.date ? parseIsoDate(mem.date) : null;
            profile.remember(mem.label, date, mem.plan);
            out.push({ id: id(), from: 'system', text: `Saved: ${mem.label}${date ? ` · ${formatShort(date)}` : ''}` });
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
    },
    [profile, demoAnswer],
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
      sendVoice: () => {
        const wedding = events.find((e) => /wedding/i.test(e.title));
        const demo = [
          ...(wedding ? [{ duration: '0:12', transcript: `Also, ${wedding.title.replace("'s wedding", '')}'s wedding is on the ${ordinal(wedding.date.getDate())} and I'm already nervous` }] : []),
          { duration: '0:07', transcript: 'Honestly, today was a lot' },
        ];
        const v = demo[Math.min(voiceCount, demo.length - 1)];
        setVoiceCount((c) => c + 1);
        const mine: Message = { id: id(), from: 'me', voice: v };
        setMessages((m) => [...(m ?? []), mine]);
        answer(v.transcript, [...(messages ?? []), mine]);
      },
    }),
    [messages, thinking, answer, voiceCount, events],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatState {
  const c = useContext(ChatContext);
  if (!c) throw new Error('useChat() must be used inside <ChatProvider>.');
  return c;
}
